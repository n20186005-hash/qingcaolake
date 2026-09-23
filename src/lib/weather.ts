// 青草湖氣象資料層
// 於伺服器端取得並整理成頁面可直接使用的結構，並在邊緣節點快取，
// 讓訪客看到「現在的天氣、要不要帶傘、未來幾天的安排」而不是原始資料。
import { ENTITY } from '../data/entity';

export const WEATHER_TIMEZONE = 'Asia/Taipei';
export const WEATHER_POINT = {
  latitude: ENTITY.latitude,
  longitude: ENTITY.longitude,
} as const;

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality';
/** 預報天數（含今天） */
const FORECAST_DAYS = 7;
/** 逐時預報要顯示的未來小時數 */
const HOURLY_HOURS = 12;
/** 邊緣快取秒數：15 分鐘 */
const FRESH_SECONDS = 900;

export interface WeatherHour {
  time: string;
  label: string;
  temperature: number;
  precipitationProbability: number;
  weatherCode: number;
  condition: string;
  icon: string;
  isDay: boolean;
}

export interface WeatherDay {
  date: string;
  label: string;
  dateLabel: string;
  weatherCode: number;
  condition: string;
  icon: string;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
  precipitationSum: number;
  maxWindGust: number;
  maxWindSpeed: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
}

/** 建議分類：出行穿搭 / 遊玩安排 / 隨身物品 */
export type GuidanceCategory = 'outfit' | 'plan' | 'pack';

export interface GuidanceItem {
  category: GuidanceCategory;
  icon: string;
  text: string;
}

/** 風險提醒：只有達到門檻才出現，未達門檻不顯示 */
export interface WeatherAlert {
  level: 'alert' | 'caution';
  icon: string;
  title: string;
  text: string;
}

export interface WeatherGuidance {
  /** 整體結論：今天適合出遊的程度 */
  level: 'good' | 'watch' | 'avoid';
  /** 一句話總結今天怎麼玩 */
  headline: string;
  /** 一句話回答「出門要不要帶傘」 */
  umbrella: string;
  rainChance: number;
  /** 快速標籤：晴朗、紫外線強、風 5 級…… */
  tags: string[];
  alerts: WeatherAlert[];
  outfit: GuidanceItem[];
  plan: GuidanceItem[];
  pack: GuidanceItem[];
}

/** 空氣品質（作為戶外停留時間的參考，非氣象預報項目） */
export interface AirQuality {
  pm25: number;
  aqi: number;
  level: string;
  tone: 'good' | 'watch' | 'avoid';
}

export interface WeatherReport {
  locationName: string;
  updatedAt: string;
  timezone: string;
  current: {
    weatherCode: number;
    isDay: boolean;
    condition: string;
    icon: string;
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    windSpeed: number;
    windGust: number;
    windDirection: number;
    windDirectionLabel: string;
    windLevel: number;
    precipitation: number;
    cloudCover: number;
  };
  today: WeatherDay;
  daily: WeatherDay[];
  hourly: WeatherHour[];
  guidance: WeatherGuidance;
  air?: AirQuality;
  source: { name: string; url: string };
}

/** Open-Meteo WMO 天氣代碼對照 */
const WEATHER_CODES: Record<number, [string, string]> = {
  0: ['晴朗', '☀️'],
  1: ['大致晴朗', '🌤️'],
  2: ['局部多雲', '⛅'],
  3: ['陰天', '☁️'],
  45: ['有霧', '🌫️'],
  48: ['霧淞', '🌫️'],
  51: ['細雨', '🌦️'],
  53: ['細雨', '🌦️'],
  55: ['較強細雨', '🌧️'],
  56: ['凍毛雨', '🌧️'],
  57: ['凍毛雨', '🌧️'],
  61: ['小雨', '🌦️'],
  63: ['中雨', '🌧️'],
  65: ['大雨', '🌧️'],
  66: ['凍雨', '🌧️'],
  67: ['凍雨', '🌧️'],
  71: ['小雪', '🌨️'],
  73: ['降雪', '🌨️'],
  75: ['大雪', '❄️'],
  77: ['霰', '🌨️'],
  80: ['短暫陣雨', '🌦️'],
  81: ['陣雨', '🌧️'],
  82: ['強陣雨', '⛈️'],
  85: ['陣雪', '🌨️'],
  86: ['強陣雪', '🌨️'],
  95: ['雷雨', '⛈️'],
  96: ['雷雨伴隨冰雹', '⛈️'],
  99: ['強雷雨伴隨冰雹', '⛈️'],
};

/** 天氣代碼分類，用於產生「該做什麼」的建議 */
const THUNDER_CODES = new Set([82, 95, 96, 99]);
const HEAVY_RAIN_CODES = new Set([63, 65, 66, 67, 81]);
const LIGHT_RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 80]);
const DRIZZLE_CODES = new Set([51, 53, 55, 56, 57, 61, 80]);
const FOG_CODES = new Set([45, 48]);
const CLEAR_CODES = new Set([0, 1]);
const CLOUDY_CODES = new Set([2, 3]);
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);

/** 蒲福風級：由公里／小時換算（0 級無風、5 級起風勢明顯、7 級以上需留意安全） */
export function beaufort(kmh: number): number {
  const limits = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
  let level = 0;
  while (level < limits.length && kmh >= limits[level]) level += 1;
  return level;
}

export function windLevelLabel(level: number): string {
  if (level <= 2) return '微風';
  if (level <= 3) return '微風';
  if (level === 4) return '風勢和緩';
  if (level === 5) return '風勢偏大';
  if (level === 6) return '風大';
  return '強風';
}

const WIND_DIRECTIONS = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'] as const;

export function windDirectionLabel(degrees: number): string {
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return `${WIND_DIRECTIONS[index]}風`;
}

export function describeWeather(code: number, isDay = true): [string, string] {
  const [condition, icon] = WEATHER_CODES[code] ?? ['天氣變化', '🌤️'];
  if (!isDay && code <= 1) return [condition, '🌙'];
  return [condition, icon];
}

function number(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function requiredNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Invalid weather field: ${field}`);
  }
  return value;
}

function clock(iso: string | undefined): string {
  if (!iso) return '--:--';
  return iso.slice(11, 16);
}

function dayLabel(index: number, date: string): string {
  if (index === 0) return '今天';
  if (index === 1) return '明天';
  if (index === 2) return '後天';
  return new Intl.DateTimeFormat('zh-TW', {
    weekday: 'short',
    timeZone: WEATHER_TIMEZONE,
  }).format(new Date(`${date}T00:00:00+08:00`));
}

function dateLabel(date: string): string {
  const [, month, day] = date.split('-');
  return `${Number(month)}/${Number(day)}`;
}

function hourLabel(index: number, time: string): string {
  if (index === 0) return '現在';
  return `${Number(time.slice(11, 13))} 時`;
}

/** 逐條建議：只在使用者需要時才產生，最後再依重要度取前幾條顯示 */
interface Candidate extends GuidanceItem {
  weight: number;
}

function item(
  category: GuidanceCategory,
  weight: number,
  icon: string,
  text: string,
): Candidate {
  return { category, weight, icon, text };
}

/** 依現地條件挑出「該顯示哪幾條」，重要度低的會先被捨去 */
function pick(items: Candidate[], limit: number): GuidanceItem[] {
  return items
    .slice()
    .sort((a, b) => a.weight - b.weight)
    .slice(0, limit)
    .map(({ category, icon, text }) => ({ category, icon, text }));
}

function pm25Level(pm25: number): { level: string; tone: AirQuality['tone'] } {
  if (pm25 <= 15.4) return { level: '良好', tone: 'good' };
  if (pm25 <= 35.4) return { level: '普通', tone: 'good' };
  if (pm25 <= 54.4) return { level: '對敏感族群不健康', tone: 'watch' };
  if (pm25 <= 150.4) return { level: '不良', tone: 'avoid' };
  return { level: '非常不良', tone: 'avoid' };
}

export function normalizeAirQuality(raw: any): AirQuality | undefined {
  const pm25 = raw?.current?.pm2_5;
  if (typeof pm25 !== 'number' || !Number.isFinite(pm25)) return undefined;
  const { level, tone } = pm25Level(pm25);
  return { pm25, aqi: number(raw?.current?.european_aqi, 0), level, tone };
}

/**
 * 建議引擎：把氣象數字轉成「今天該穿什麼、行程怎麼排、帶什麼、有什麼風險」。
 * 原則是只輸出可執行的建議，並且只在條件成立時出現；
 * 遊客不會看到「相對濕度 78%」這種要自己翻譯的資訊。
 */
export function buildGuidance(
  current: WeatherReport['current'],
  today: WeatherDay,
  daily: WeatherDay[],
  air?: AirQuality,
): WeatherGuidance {
  const rainChance = Math.round(today.precipitationProbability);
  const codes = [current.weatherCode, today.weatherCode];
  const has = (set: Set<number>) => codes.some((code) => set.has(code));

  const thunder = has(THUNDER_CODES);
  const heavyRain = has(HEAVY_RAIN_CODES) || today.precipitationSum >= 40 || rainChance >= 85;
  const lightRain = has(LIGHT_RAIN_CODES) || today.precipitationSum >= 0.5 || rainChance >= 40;
  const drizzle = has(DRIZZLE_CODES);
  const foggy = has(FOG_CODES);
  const snowy = has(SNOW_CODES);
  const clearSky = has(CLEAR_CODES) && !lightRain && !thunder;
  const cloudySky = has(CLOUDY_CODES) && !lightRain && !thunder;

  // 持續風與陣風分開看：日常判斷用持續風，安全提醒才看陣風，避免把陣風當成常態風勢。
  const sustainedLevel = Math.max(beaufort(today.maxWindSpeed), beaufort(current.windSpeed));
  const gustLevel = beaufort(today.maxWindGust);
  const windLevel = Math.max(sustainedLevel, gustLevel - 2);
  const windLabel = windLevelLabel(windLevel);

  const high = Math.round(today.maxTemperature);
  const low = Math.round(today.minTemperature);
  const gap = high - low;
  // 體感以今日區間為界；若上游資料異常（例如現在體感與今日高低溫矛盾），寧可夾住也不給出自相矛盾的建議
  const feels = Math.round(Math.min(Math.max(current.apparentTemperature, low - 3), high + 3));
  const uv = today.uvIndexMax;
  const humid = current.humidity >= 70;
  const rainNext3Days = daily
    .slice(0, 3)
    .reduce((sum, day) => sum + day.precipitationSum, 0);

  /* ---------- 風險提醒：有才顯示 ---------- */
  const alerts: WeatherAlert[] = [];

  if (thunder) {
    alerts.push({
      level: 'alert',
      icon: '⛈️',
      title: '雷雨訊號出現',
      text: '請調整行程：遠離水域、碼頭、橋梁與空曠處，也不要在樹下避雨。湖上活動與水岸設施多半暫停。',
    });
  } else if (heavyRain) {
    alerts.push({
      level: 'alert',
      icon: '🌧️',
      title: '降雨偏強',
      text: '步道濕滑、低窪處容易積水，不建議安排長時間戶外行程；船班與水岸設施可能停擺，請先確認現場公告。',
    });
  }

  if (sustainedLevel >= 7 || gustLevel >= 7) {
    const strongWindDetail =
      `預估持續風約 ${sustainedLevel} 級` +
      (gustLevel > sustainedLevel ? `、陣風可達 ${gustLevel} 級` : '') +
      '：請遠離湖岸、大樹與鬆動招牌，避免在橋上長時間停留；水上活動大概率停擺。';
    alerts.push({
      level: 'alert',
      icon: '💨',
      title: gustLevel >= 7 && sustainedLevel < 7 ? '陣風強勁' : '強風來襲',
      text: strongWindDetail,
    });
  }

  if (high >= 36) {
    alerts.push({
      level: 'alert',
      icon: '🥵',
      title: '高溫警示',
      text: '體感溫度很高，請避開 11:00—15:00 的正午時段，定時補水、找樹蔭或室內空間休息。',
    });
  }

  if (low <= 6) {
    alerts.push({
      level: 'caution',
      icon: '🥶',
      title: '低溫偏冷',
      text: '氣溫偏低，湖面風寒感受更明顯，請備妥保暖衣物並縮短戶外停留時間。',
    });
  }

  if (foggy) {
    alerts.push({
      level: 'caution',
      icon: '🌫️',
      title: '湖區容易起霧',
      text: '能見度不佳：開車請放慢並開霧燈，遠景與對岸看不清，拍照建議改走近景。',
    });
  }

  if (snowy) {
    alerts.push({
      level: 'caution',
      icon: '🌨️',
      title: '低溫降水',
      text: '有降雪或冰霰機會，步道與階梯可能結冰濕滑，請穿防滑鞋並放慢腳步。',
    });
  }

  if (air && air.tone === 'avoid') {
    alerts.push({
      level: 'caution',
      icon: '😷',
      title: `空氣品質${air.level}`,
      text: `PM2.5 ${Math.round(air.pm25)} µg/m³，建議減少戶外劇烈活動，敏感族群請縮短停留並配戴口罩。`,
    });
  }

  /* ---------- 出行穿搭 ---------- */
  const outfit: Candidate[] = [];

  if (windLevel >= 5) {
    outfit.push(
      item('outfit', 1, '🧥', '風勢明顯：建議防水防風外套，帽子選有繫帶的款式，寬鬆長裙與絲巾也不適合。'),
    );
  }
  if (heavyRain || thunder) {
    outfit.push(item('outfit', 2, '🧥', '風雨明顯，防水外套加快乾長褲會比牛仔褲舒服，鞋子也請選防滑好走的款式。'));
  }
  const baseOutfit =
    feels >= 30
      ? item('outfit', 3, '👕', '高溫悶熱，建議輕薄透氣的排汗衣物，避免厚重或深色材質。')
      : feels >= 24
        ? item('outfit', 4, '👕', '天氣溫暖，短袖即可；湖區風大，可多帶一件薄外套備用。')
        : feels >= 18
          ? item('outfit', 5, '🧥', '體感舒適，短袖加一件薄外套，早晚都好調整。')
          : feels >= 12
            ? item('outfit', 6, '🧥', '體感偏涼，建議長袖加上防風外套。')
            : item('outfit', 6, '🧣', '體感寒冷，建議厚外套加上圍巾，並戴手套保暖。');
  // 風雨條件已經給過外套建議時，不重複基本穿著
  if (!((heavyRain || thunder) && feels >= 12 && feels < 26)) outfit.push(baseOutfit);
  if (gap >= 8) {
    outfit.push(item('outfit', 7, '🧥', `早晚溫差約 ${gap} 度，建議洋蔥式穿著，方便中午增減衣物。`));
  }
  if (uv >= 5 && feels >= 20) {
    outfit.push(
      item('outfit', 8, '🧴', `紫外線${uv >= 8 ? '很強' : '偏強'}，建議長袖或薄外套遮蔽，並加強防曬。`),
    );
  }

  /* ---------- 遊玩安排 ---------- */
  const plan: Candidate[] = [];

  if (thunder) {
    plan.push(item('plan', 1, '⛔', '雷陣雨期間不要停留在水域、碼頭、橋梁與空曠處，改走室內景點等候天氣轉好。'));
  }
  if (heavyRain && !thunder) {
    plan.push(item('plan', 2, '🚫', '不建議長時間戶外行程；船隻與 SUP 多半停擺，優先安排室內景點或改期。'));
  }
  if (high >= 34) {
    plan.push(item('plan', 3, '🌡️', '高溫炎熱，把戶外時間挪到 10:30 前與 16:30 後，正午找室內空間休息。'));
  }
  if (windLevel >= 5) {
    const gustNote = gustLevel > windLevel ? `、陣風 ${gustLevel} 級` : '';
    plan.push(
      item('plan', 4, '💨', `${windLabel}（約 ${windLevel} 級${gustNote}）：湖面風浪明顯，船隻與 SUP 可能暫停，橋上與岸邊停留時間建議縮短。`),
    );
  }
  if (rainChance >= 60) {
    plan.push(item('plan', 5, '🏛️', `降雨機率 ${rainChance}%：戶外行程建議提前或延後，並先想好雨天備案。`));
  }
  if (rainChance >= 30 && rainChance < 60) {
    plan.push(item('plan', 6, '🌦️', '有機會出現短暫陣雨：把環湖拆成兩段，遇到雨就近找涼亭或室內空間，不用勉強走完。'));
  }
  if (high >= 32 && high < 34) {
    plan.push(item('plan', 6, '🥵', '氣溫偏高，避開 11:00—15:00 的正午時段，並縮短戶外停留。'));
  }
  if (uv >= 8) {
    plan.push(item('plan', 7, '🕶️', '紫外線很強，正午前後請縮短曝曬時間，並定時補水。'));
  }
  if (foggy) {
    plan.push(item('plan', 7, '🌫️', '能見度不佳，不適合遠眺或拍攝大景，改走有鋪面、指標清楚的近景步道。'));
  }
  if (low <= 12) {
    plan.push(item('plan', 7, '🧣', '氣溫偏低，建議縮短戶外停留並多安排室內休息，湖面風寒感受更明顯。'));
  }
  if (rainNext3Days >= 50) {
    plan.push(item('plan', 8, '🌊', '近日累積雨量較多，湖水水位與水色都會改變，岸邊步道可能濕滑或局部積水，請留意現場警示。'));
  }
  if (lightRain && !heavyRain && !thunder) {
    plan.push(item('plan', 8, '🚶', '地面濕滑，請放慢腳步，避開階梯邊緣與木棧道，鞋底抓地力比什麼都重要。'));
  }
  if (air && air.tone === 'watch') {
    plan.push(item('plan', 8, '🌫️', `空氣品質${air.level}，建議降低活動強度，敏感族群縮短戶外停留。`));
  }
  // 天候不穩時不再提「適合久留」的建議，避免與上方安全提醒互相矛盾
  if (alerts.length === 0) {
    if (clearSky) {
      plan.push(item('plan', 9, '📷', '天氣晴朗，適合環湖散步與拍照；清晨與黃昏的湖面倒影最漂亮。'));
    }
    if (cloudySky) {
      plan.push(item('plan', 9, '📷', '光線柔和又不曝曬，很適合長時間步行與拍照。'));
    }
  }
  if (humid && high >= 28) {
    plan.push(item('plan', 9, '💦', '天氣悶濕，體力消耗比平常快，記得多休息、多補水。'));
  }

  /* ---------- 隨身物品 ---------- */
  const pack: Candidate[] = [];

  if (thunder || heavyRain) {
    pack.push(item('pack', 1, '🧥', '雨衣（風大時長柄雨傘不好用，也容易被吹壞）'));
  } else if (lightRain || rainChance >= 30) {
    pack.push(item('pack', 2, '🌂', drizzle ? '折疊傘備用' : '折疊傘或輕便雨衣'));
  }
  if (uv >= 5) {
    pack.push(item('pack', 3, '🧴', '防曬乳、太陽眼鏡、遮陽帽'));
  } else if (high >= 32) {
    // 氣溫偏高時，即便紫外線指數未達「偏強」，戶外久留仍要防曬（對應「氣溫≥32℃ → 隨身防曬用品」）
    pack.push(item('pack', 3, '🧴', '防曬乳與遮陽帽（氣溫偏高，戶外久留仍要防曬）'));
  }
  if (feels >= 28 || high >= 30) {
    pack.push(item('pack', 4, '💧', '充足的飲用水（每人至少 1,000 ml）與簡易防暑用品'));
  }
  if (low <= 20 || gap >= 8 || windLevel >= 5) {
    const jacketNote =
      windLevel >= 5 ? '（湖區風大，防風比保暖更重要）' : gap >= 8 ? '（早晚偏涼）' : '（清晨與傍晚較涼）';
    pack.push(item('pack', 5, '🧥', `可增減的外套${jacketNote}`));
  }
  if (high >= 24 && (humid || rainChance >= 30)) {
    pack.push(item('pack', 6, '🦟', '防蚊液（湖區植被與積水處蚊蟲較多）'));
  }
  if (air && air.tone !== 'good') {
    pack.push(item('pack', 6, '😷', '口罩（空氣品質較差時使用）'));
  }
  if (windLevel >= 6) {
    pack.push(item('pack', 7, '🪮', '帽子建議選有繫帶的款式，或改戴頭巾避免被吹落'));
  }
  if (
    windLevel <= 4 &&
    !thunder &&
    !foggy &&
    rainChance < 50 &&
    high >= 22 &&
    (!air || air.tone === 'good')
  ) {
    pack.push(item('pack', 8, '🎒', '若要搭船或玩 SUP：替換衣物、毛巾與防水袋'));
  }
  if (pack.length === 0) {
    pack.push(item('pack', 9, '🎒', '飲水與行動電源即可，其餘依個人需求準備'));
  }

  /* ---------- 一句話結論 ---------- */
  const worst = alerts.some((alert) => alert.level === 'alert');
  const level: WeatherGuidance['level'] =
    worst || rainChance >= 70
      ? 'avoid'
      : alerts.length > 0 || rainChance >= 40 || windLevel >= 5 || high >= 32 || low <= 12 || uv >= 8
        ? 'watch'
        : 'good';

  const headline =
    level === 'avoid'
      ? '天氣條件不佳，建議調整行程或改走室內備案'
      : level === 'watch'
        ? '可以出門，但請依下方提醒調整時間與裝備'
        : '天氣條件不錯，適合安排湖區行程';

  const umbrella =
    thunder || heavyRain
      ? '會下雨，請帶雨衣（風大時不建議長柄傘）'
      : rainChance >= 60
        ? '降雨機率高，記得帶雨具並留雨天備案'
        : rainChance >= 30 || lightRain
          ? '可能飄雨，帶把折傘備用比較安心'
          : '不太需要帶傘，仍建議放一把在車上';

  const tags: string[] = [today.condition];
  if (rainChance >= 30) tags.push(`降雨 ${rainChance}%`);
  if (windLevel >= 2) {
    tags.push(windLevel <= 3 ? windLabel : `${windLabel} ${windLevel} 級`);
  }
  if (uv >= 5) tags.push(`紫外線${uv >= 8 ? '很強' : '偏強'}`);
  if (high >= 32) tags.push(`高溫 ${high}°`);
  else if (low <= 12) tags.push(`低溫 ${low}°`);
  else tags.push(`${low}—${high}°`);
  if (air && air.tone !== 'good') tags.push(`空氣${air.level}`);

  return {
    level,
    headline,
    umbrella,
    rainChance,
    tags: tags.slice(0, 5),
    alerts,
    outfit: pick(outfit, 3),
    plan: pick(plan, 4),
    pack: pick(pack, 5),
  };
}

/** 未來每日起居建議：把該日的預報條件收斂成一句話，直接告訴訪客「這天適不適合去」 */
export interface DayAdvice {
  tone: 'good' | 'watch' | 'avoid';
  icon: string;
  hint: string;
}

export function buildDayAdvice(day: WeatherDay): DayAdvice {
  const code = day.weatherCode;
  const rainChance = Math.round(day.precipitationProbability);
  const high = Math.round(day.maxTemperature);
  const low = Math.round(day.minTemperature);
  const wind = beaufort(day.maxWindSpeed);
  const gust = beaufort(day.maxWindGust);
  const uv = day.uvIndexMax;

  const thunder = THUNDER_CODES.has(code);
  const heavy = HEAVY_RAIN_CODES.has(code) || day.precipitationSum >= 40 || rainChance >= 85;
  const clear = CLEAR_CODES.has(code) && !thunder;
  const cloudy = CLOUDY_CODES.has(code) && !thunder;

  const parts: string[] = [];
  let tone: DayAdvice['tone'] = 'good';
  let icon = '✅';

  if (thunder || heavy) {
    tone = 'avoid';
    icon = '⚠️';
    parts.push('易有強降雨，建議安排室內備案');
  } else if (rainChance >= 60) {
    tone = 'watch';
    icon = '🌂';
    parts.push('降雨機率偏高，出門帶傘');
  } else if (rainChance >= 30) {
    parts.push('可能有短暫陣雨，備把傘');
  }

  if (high >= 34) {
    if (tone === 'good') tone = 'watch';
    parts.push('高溫炎熱，避開正午時段');
  } else if (high >= 32) {
    parts.push('氣溫偏高，注意防曬補水');
  }
  if (low <= 10) parts.push('早晚偏冷，備外套');

  if (wind >= 6 || gust >= 7) {
    if (tone === 'good') tone = 'watch';
    parts.push('風勢偏強，水上活動易暫停');
  }
  if (uv >= 8) parts.push('紫外線很強，加強防曬');

  if (parts.length === 0) {
    if (clear) {
      icon = '☀️';
      parts.push('天氣穩定，適合安排湖區行程');
    } else if (cloudy) {
      icon = '⛅';
      parts.push('雲量偏多，散步拍照都合適');
    } else {
      parts.push('天氣尚穩，出發前再看即時預報');
    }
  }

  return { tone, icon, hint: parts.join('；') };
}

export function upstreamUrl(): URL {
  const url = new URL(FORECAST_ENDPOINT);
  url.searchParams.set('latitude', String(WEATHER_POINT.latitude));
  url.searchParams.set('longitude', String(WEATHER_POINT.longitude));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
  );
  url.searchParams.set(
    'hourly',
    'temperature_2m,precipitation_probability,weather_code,is_day',
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,sunrise,sunset',
  );
  url.searchParams.set('timezone', WEATHER_TIMEZONE);
  url.searchParams.set('forecast_days', String(FORECAST_DAYS));
  return url;
}

/** 空氣品質（作為戶外停留時間的參考，非氣象預報項目） */
export function airQualityUrl(): URL {
  const url = new URL(AIR_QUALITY_ENDPOINT);
  url.searchParams.set('latitude', String(WEATHER_POINT.latitude));
  url.searchParams.set('longitude', String(WEATHER_POINT.longitude));
  url.searchParams.set('current', 'pm2_5,european_aqi');
  url.searchParams.set('timezone', WEATHER_TIMEZONE);
  return url;
}

async function fetchAirQuality(): Promise<AirQuality | undefined> {
  try {
    const response = await fetch(airQualityUrl(), { headers: { Accept: 'application/json' } });
    if (!response.ok) return undefined;
    return normalizeAirQuality(await response.json());
  } catch {
    return undefined;
  }
}

export function normalizeWeather(raw: any, air?: AirQuality): WeatherReport {
  if (!raw?.current || !raw?.daily || !Array.isArray(raw.daily.time)) {
    throw new Error('Incomplete weather response');
  }

  const currentCode = requiredNumber(raw.current.weather_code, 'current.weather_code');
  const [currentCondition, currentIcon] = describeWeather(
    currentCode,
    raw.current.is_day !== 0,
  );

  const daily: WeatherDay[] = raw.daily.time
    .slice(0, FORECAST_DAYS)
    .map((date: string, index: number) => {
      const code = requiredNumber(raw.daily.weather_code?.[index], `daily.weather_code.${index}`);
      const [condition, icon] = describeWeather(code);

      return {
        date,
        label: dayLabel(index, date),
        dateLabel: dateLabel(date),
        weatherCode: code,
        condition,
        icon,
        maxTemperature: requiredNumber(
          raw.daily.temperature_2m_max?.[index],
          `daily.temperature_2m_max.${index}`,
        ),
        minTemperature: requiredNumber(
          raw.daily.temperature_2m_min?.[index],
          `daily.temperature_2m_min.${index}`,
        ),
        precipitationProbability: number(
          raw.daily.precipitation_probability_max?.[index],
          0,
        ),
        precipitationSum: number(raw.daily.precipitation_sum?.[index], 0),
        maxWindGust: number(raw.daily.wind_gusts_10m_max?.[index], 0),
        maxWindSpeed: number(raw.daily.wind_speed_10m_max?.[index], 0),
        uvIndexMax: number(raw.daily.uv_index_max?.[index], 0),
        sunrise: clock(raw.daily.sunrise?.[index]),
        sunset: clock(raw.daily.sunset?.[index]),
      };
    });

  if (daily.length < 2) throw new Error('Daily forecast unavailable');

  const hours: WeatherHour[] = [];
  if (Array.isArray(raw.hourly?.time)) {
    const currentHour = String(raw.current.time ?? '').slice(0, 13);
    let start = raw.hourly.time.findIndex(
      (time: string) => String(time).slice(0, 13) >= currentHour,
    );
    if (start < 0) start = 0;

    for (let i = start; i < raw.hourly.time.length && hours.length < HOURLY_HOURS; i += 1) {
      const time: string = raw.hourly.time[i];
      const code = number(raw.hourly.weather_code?.[i], 0);
      const isDay = raw.hourly.is_day?.[i] !== 0;
      const [condition, icon] = describeWeather(code, isDay);
      hours.push({
        time,
        label: hourLabel(hours.length, time),
        temperature: number(raw.hourly.temperature_2m?.[i], daily[0].maxTemperature),
        precipitationProbability: number(raw.hourly.precipitation_probability?.[i], 0),
        weatherCode: code,
        condition,
        icon,
        isDay,
      });
    }
  }

  const windSpeed = number(raw.current.wind_speed_10m, 0);
  const windDirection = number(raw.current.wind_direction_10m, 0);

  const current = {
    weatherCode: currentCode,
    isDay: raw.current.is_day !== 0,
    condition: currentCondition,
    icon: currentIcon,
    temperature: requiredNumber(raw.current.temperature_2m, 'current.temperature_2m'),
    apparentTemperature: requiredNumber(
      raw.current.apparent_temperature,
      'current.apparent_temperature',
    ),
    humidity: number(raw.current.relative_humidity_2m, 0),
    windSpeed,
    windGust: number(raw.current.wind_gusts_10m, 0),
    windDirection,
    windDirectionLabel: windDirectionLabel(windDirection),
    windLevel: beaufort(windSpeed),
    precipitation: number(raw.current.precipitation, 0),
    cloudCover: number(raw.current.cloud_cover, 0),
  };

  return {
    locationName: `${ENTITY.localName}（${ENTITY.fullName}）`,
    updatedAt: `${raw.current.time}:00+08:00`,
    timezone: WEATHER_TIMEZONE,
    current,
    today: daily[0],
    daily,
    hourly: hours,
    guidance: buildGuidance(current, daily[0], daily, air),
    air,
    source: {
      name: 'Open-Meteo 開放氣象資料',
      url: 'https://open-meteo.com/',
    },
  };
}

/** 直接向氣象服務取得並整理資料（不快取） */
export async function fetchWeatherReport(): Promise<WeatherReport> {
  const [response, air] = await Promise.all([
    fetch(upstreamUrl(), { headers: { Accept: 'application/json' } }),
    fetchAirQuality(),
  ]);
  if (!response.ok) throw new Error(`Weather upstream returned ${response.status}`);
  return normalizeWeather(await response.json(), air);
}

interface EdgeCache {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
}

function edgeCache(): EdgeCache | undefined {
  return (globalThis as unknown as { caches?: { default?: EdgeCache } }).caches?.default;
}

export interface CachedReport {
  report: WeatherReport | null;
  cached: boolean;
}

/**
 * 取得氣象資料：優先讀取邊緣快取，未命中才回源，並把結果寫回快取。
 * 回源失敗時，若有過期快取仍會回傳（stale-while-revalidate 的補強）。
 */
export async function getWeatherReport(): Promise<CachedReport> {
  const cache = edgeCache();
  const key = new Request('https://qingcaolake.com/weather-report/v2', { method: 'GET' });

  if (cache) {
    try {
      const hit = await cache.match(key);
      if (hit) {
        return { report: (await hit.json()) as WeatherReport, cached: true };
      }
    } catch {
      /* 快取讀取失敗時直接回源 */
    }
  }

  const report = await fetchWeatherReport();
  if (cache) {
    const stored = new Response(JSON.stringify(report), {
      headers: { 'content-type': 'application/json' },
    });
    try {
      await cache.put(key, stored);
    } catch {
      /* 寫入快取失敗不影響顯示 */
    }
  }

  return { report, cached: false };
}

export const WEATHER_CACHE_SECONDS = FRESH_SECONDS;
