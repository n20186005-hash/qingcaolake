// 季度遊覽策略：把氣象、水況與生態觀察放在一起看，
// 讓訪客知道「什麼季節來、會遇到什麼、要準備什麼」。
// 氣候數值為新竹地區長期氣候平均的概略區間，精確統計請以中央氣象署公布資料為準。

export const CLIMATE_NOTE =
  '下表為新竹地區長期氣候平均的概略區間，用來判斷行程節奏，不用來預測某一天的天气；單日狀況請看上方即時預報或中央氣象署。';

export const CLIMATE_CONTEXT = {
  station: '中央氣象署 新竹氣象站',
  period: '1991—2020 年氣候平均值（概略區間）',
  traits: [
    '新竹素有「風城」之稱，9 月至翌年 4 月東北季風強，湖面與橋上風勢比市區更明顯。',
    '5—6 月為梅雨季，6—8 月午後雷陣雨頻繁，7—9 月為颱風影響期間。',
    '全年相對濕度高，冬季日照時數偏少，體感常比氣溫更冷。',
  ],
};

export interface ClimateRow {
  item: string;
  spring: string;
  summer: string;
  autumn: string;
  winter: string;
}

export const CLIMATE_TABLE: ClimateRow[] = [
  {
    item: '月均溫（概略）',
    spring: '18—25°C',
    summer: '27—29°C',
    autumn: '21—28°C',
    winter: '16—18°C',
  },
  {
    item: '體感特性',
    spring: '潮濕、早晚溫差大',
    summer: '悶熱、日照強',
    autumn: '白天舒適、風漸強',
    winter: '風寒明顯、偏濕冷',
  },
  {
    item: '降雨節奏',
    spring: '春雨與濃霧，間歇降雨',
    summer: '午後雷陣雨、颱風',
    autumn: '颱風尾與東北季風降雨',
    winter: '陰雨綿長、雨日偏多',
  },
  {
    item: '平均風勢',
    spring: '中等',
    summer: '較弱，雷雨前後轉強',
    autumn: '明顯增強',
    winter: '最強，陣風常達 6 級以上',
  },
  {
    item: '湖區水位',
    spring: '梅雨前偏低，梅雨後回升',
    summer: '颱風與雷雨補注，水位較高',
    autumn: '仍偏高，颱風後可能混濁',
    winter: '枯水期，水位與湖面最小',
  },
  {
    item: '人潮',
    spring: '舒適，假日中等',
    summer: '最多，戲水與搭船集中',
    autumn: '次多，拍照族最愛',
    winter: '最少，散步最安靜',
  },
];

export interface SeasonStrategy {
  id: 'spring' | 'summer' | 'autumn' | 'winter';
  name: string;
  months: string;
  headline: string;
  weather: string;
  water: string;
  wildlife: string;
  bestFor: string;
  watch: string[];
}

export const SEASONS: SeasonStrategy[] = [
  {
    id: 'spring',
    name: '春季',
    months: '3—5 月',
    headline: '氣溫最舒服，但天氣變化快、濕度高',
    weather:
      '氣溫從 18°C 左右回升到 25°C，早晚偏涼。春雨與濃霧常見，有時出現能見度低的「回南天」，雨後湖面容易起霧。',
    water:
      '梅雨前屬枯水期末，水位與湖面範圍通常較小，岸邊泥灘露出較多；梅雨到來後水位快速回升。此段時間湖水非飲用水源，不建議下水或戲水。',
    wildlife:
      '冬候鳥陸續北返，仍可見小水鴨等雁鴨在湖面停棲；鷺科、紅冠水雞開始頻繁活動，周邊昆蟲與蝴蝶數量增加。',
    bestFor: '怕熱的長者、想慢慢散步的親子；環湖步道走一圈最舒服。',
    watch: [
      '濃霧時開車請開燈並放慢速度，湖岸步道濕滑請穿防滑鞋。',
      '早晚溫差大，建議加一件可收納的薄外套。',
      '梅雨期間降雨集中，出發前先確認當日雨勢與水位。',
    ],
  },
  {
    id: 'summer',
    name: '夏季',
    months: '6—8 月',
    headline: '水上活動最熱鬧，但高溫與雷雨是主要風險',
    weather:
      '月均溫 27—29°C，正午體感常超過 35°C。午後雷陣雨說來就來，雷雨前後陣風明顯增強；7—9 月為颱風季。',
    water:
      '水位通常最高，水色因泥沙與藻類偏綠。高溫容易造成藻類增生，水域遊憩活動是否開放由經營單位依水質與天候評估。',
    wildlife:
      '鷺科與紅冠水雞進入繁殖活躍期，蜻蜓、蝴蝶、蛙類在清晨與黃昏最常見；岸邊水生植物生長旺盛。',
    bestFor: '想玩天鵝船、電動船與 SUP 的遊客；清晨與傍晚最適合拍照與散步。',
    watch: [
      '正午紫外線強，請補水、戴帽並做好防曬。',
      '聽到雷聲請立刻離開水面、碼頭、橋梁與空曠處，不要在大樹下停留。',
      '颱風前後與豪雨期間步道可能封閉，請以現場公告為準。',
    ],
  },
  {
    id: 'autumn',
    name: '秋季',
    months: '9—11 月',
    headline: '拍照條件最好，風勢開始增強',
    weather:
      '月均溫從 28°C 降到 21°C，白天涼爽。9 月仍有颱風機會，10 月起東北季風南下，風勢明顯變強。',
    water:
      '水位仍偏高。颱風或豪雨後短期內水色偏濁，需要一兩天沉澱；枯水期尚未開始。',
    wildlife:
      '冬候鳥開始抵達，雁鴨科陸續出現在湖面；鷺科聚集數量增加，是觀察水鳥的好季節。',
    bestFor: '攝影愛好者、想避開夏日高溫的遊客；夕陽與湖面倒影在這個季節較容易拍到。',
    watch: [
      '風大時湖面倒影不易成形，拍攝可改以橋體與山林為主。',
      '早晚轉涼，外套與防風衣物建議帶著。',
      '颱風警報期間請勿前往湖區，山區與湖畔落枝風險高。',
    ],
  },
  {
    id: 'winter',
    name: '冬季',
    months: '12—2 月',
    headline: '人最少、水鳥最多，但風寒與濕冷明顯',
    weather:
      '月均溫 16—18°C，日照時數少、陰雨天偏多。東北季風最強，湖面與橋上的陣風常讓人站不太穩。',
    water:
      '進入枯水期，水位與湖面範圍最小，部分岸邊露出泥灘；水質相對穩定，但水溫低，不建議任何涉水行為。',
    wildlife:
      '候鳥度冬高峰，湖面可見小水鴨、花嘴鴨等雁鴨與鷺科混群；清晨與黃昏是觀察與拍攝的最佳時段。',
    bestFor: '想安靜散步、觀察水鳥的遊客；避開人潮、慢慢走一圈。',
    watch: [
      '風寒效應讓體感比實際氣溫更低，防風外套、帽子與手套很實用。',
      '陰雨時步道濕滑，建議穿有抓地力的鞋。',
      '日落早，建議下午 4 點前完成環湖，避免天色過暗。',
    ],
  },
];

export interface MonthRow {
  month: string;
  weather: string;
  focus: string;
}

/** 12 個月速查：一個月一行，直接對照行程安排 */
export const MONTH_GUIDE: MonthRow[] = [
  { month: '1 月', weather: '濕冷、風強、雨日多', focus: '水鳥度冬高峰，適合短程散步與觀察' },
  { month: '2 月', weather: '仍偏冷，偶有短暫回暖', focus: '枯水期湖面最小，岸線地形看得最清楚' },
  { month: '3 月', weather: '回溫、春雨與濃霧', focus: '繞湖散步舒適，注意霧中行車安全' },
  { month: '4 月', weather: '溫暖潮濕，偶有陣雨', focus: '生態轉旺，蝴蝶與蜻蜓開始出現' },
  { month: '5 月', weather: '梅雨前哨，降雨增加', focus: '水位開始回升，出發前確認雨勢' },
  { month: '6 月', weather: '梅雨與午後雷陣雨', focus: '水上活動依天候開放，留意雷雨' },
  { month: '7 月', weather: '高溫炎熱、颱風季', focus: '水上活動最熱門，務必防曬補水' },
  { month: '8 月', weather: '最熱、雷雨頻繁', focus: '建議清晨或傍晚前來，避開正午' },
  { month: '9 月', weather: '仍有颱風，白天悶熱', focus: '風勢漸強，攝影與散步條件轉好' },
  { month: '10 月', weather: '涼爽、東北季風增強', focus: '夕陽與倒影最好拍，注意防風' },
  { month: '11 月', weather: '舒適轉涼、候鳥抵達', focus: '水鳥觀察開始，適合長距離環湖' },
  { month: '12 月', weather: '濕冷、降雨偏多', focus: '人潮最少，注意保暖與步道濕滑' },
];
