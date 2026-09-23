import { SITE, GOOGLE_MAPS } from './site';

/**
 * 單景點 SEO 實體綁定設定（Single-Attraction Entity Binding）
 *
 * 本檔把「Green Grass Lake／青草湖」這個地理實體的所有關鍵欄位集中在一處，
 * 供 JSON-LD、TDK、Open Graph、正文語義與地圖區塊共用。
 * 只要替換本檔內容，即可把同一套模板套用到其他單景點網站。
 *
 * 對應變數：
 *  - DOMAIN_NAME            → SITE.url 的網域
 *  - ATTRACTION_FULL_NAME   → ENTITY.fullName
 *  - ATTRACTION_SHORT_NAME  → ENTITY.shortName
 *  - CITY_NAME              → ENTITY.locality / localityLocal
 *  - STATE_PROVINCE         → ENTITY.region / regionLocal
 *  - COUNTRY_NAME           → ENTITY.country / countryLocal
 *  - COUNTRY_CODE_2LETTER   → ENTITY.countryCode
 *  - POSTAL_CODE            → ENTITY.postalCode
 *  - LATITUDE / LONGITUDE   → ENTITY.latitude / ENTITY.longitude
 *  - MAPS_SHARE_URL         → ENTITY.mapsShareUrl
 *  - MAPS_EMBED_SRC         → ENTITY.mapsEmbedSrc
 *  - NEARBY_LANDMARK_1 / 2  → ENTITY.nearbyLandmark1 / nearbyLandmark2
 *  - GOVT_TOURISM_URL       → ENTITY.govtTourismUrl
 */
export const ENTITY = {
  /** 官方英文全稱（台灣觀光署、Google 地標使用） */
  fullName: 'Green Grass Lake',
  /** 域名 qingcaolake.com 對應的俗稱 */
  shortName: 'Qingcao Lake',
  /** 在地正名 */
  localName: '青草湖',

  /** 供 alternateName 使用的所有英文／中文別名 */
  alternateNames: ['青草湖', 'Qingcao Lake', 'Qing Cao Lake', 'Green Grass Lake', '新竹青草湖'],

  // 地址（依 Google 地標：East District, Hsinchu City, Taiwan 300）
  locality: 'East District',
  localityLocal: '東區',
  region: 'Hsinchu City',
  regionLocal: '新竹市',
  country: 'Taiwan',
  countryLocal: '臺灣',
  countryCode: 'TW',
  postalCode: '300',
  streetAddress: '明湖路 1075 巷 82 號',
  streetAddressEn: 'Minghu Rd., Ln. 1075, No. 82',
  plusCode: 'QXFC+X9 East District, Hsinchu City, Taiwan',

  // 地理座標
  latitude: 24.7749348,
  longitude: 120.9709015,

  // 地圖
  mapsShareUrl: 'https://maps.app.goo.gl/uAArGuKHK2miGE5T8',
  mapsPlaceUrl: GOOGLE_MAPS.placeUrl,
  mapsEmbedSrc: GOOGLE_MAPS.embedUrl,

  // 周邊核心地標
  nearbyLandmark1: 'Yingyue Bridge',
  nearbyLandmark1Local: '映月橋',
  nearbyLandmark2: 'Yufei Island',
  nearbyLandmark2Local: '於飛島',

  // 政府／官方旅遊入口
  govtTourismUrl:
    'https://tourism.hccg.gov.tw/chtravel/app/travel/view?id=25&module=travel&serno=da9f954f-6429-424a-be78-943d7df5662a',
  govtTourismLabel: '新竹市觀光旅遊網 Hsinchu City Tourism',
  govtTourismCountryLabel: 'Taiwan Tourism Administration',

  // Google 地標評分（易變資訊：附來源與查詢日期，並提醒會隨時間變動）
  rating: {
    value: 4.2,
    reviewCount: 5601,
    bestRating: 5,
    category: 'Tourist attraction',
    categoryLocal: '觀光景點',
    sourceLabel: 'Google 地圖 · Green Grass Lake（青草湖）',
    sourceUrl: 'https://maps.app.goo.gl/uAArGuKHK2miGE5T8',
    /** 本站查詢／核對日期 */
    checkedAt: '2026-09-23',
  },
} as const;

/** 實體在 Knowledge Graph 中的錨定 ID */
export const ATTRACTION_ENTITY_ID = `${SITE.url}/#attraction`;
export const WEBSITE_ENTITY_ID = `${SITE.url}/#website`;
export const ORGANIZATION_ENTITY_ID = `${SITE.url}/#organization`;

/** 數字格式化：5601 → 5,601 */
export const formatNumber = (value: number): string => value.toLocaleString('en-US');

/** 英文描述（供 schema／OG 使用） */
export const ENTITY_DESCRIPTION_EN =
  'Comprehensive visitor guide to Green Grass Lake (青草湖) in East District, Hsinchu City, Taiwan — location map, how to visit, nearby Yingyue Bridge and Yufei Island, opening details and travel tips.';

/** 地理麵包屑：Green Grass Lake → Hsinchu City → Taiwan */
export const GEO_BREADCRUMB = [
  ENTITY.fullName,
  ENTITY.regionLocal,
  ENTITY.countryLocal,
] as const;

/**
 * 產生 TouristAttraction 結構化資料。
 * image 由呼叫端帶入（build 後才有穩定 URL），確保 Google 能取得圖片節點。
 */
export function buildAttractionSchema(imageUrl?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    '@id': ATTRACTION_ENTITY_ID,
    name: ENTITY.fullName,
    alternateName: [
      ...new Set([
        ENTITY.localName,
        ENTITY.shortName,
        `${ENTITY.region} ${ENTITY.fullName}`,
        ...ENTITY.alternateNames,
      ]),
    ],
    description: ENTITY_DESCRIPTION_EN,
    url: SITE.url,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    isAccessibleForFree: true,
    publicAccess: true,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${ENTITY.streetAddress} / ${ENTITY.streetAddressEn}`,
      addressLocality: ENTITY.locality,
      addressRegion: ENTITY.region,
      postalCode: ENTITY.postalCode,
      addressCountry: ENTITY.countryCode,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: ENTITY.latitude,
      longitude: ENTITY.longitude,
    },
    hasMap: ENTITY.mapsShareUrl,
    sameAs: [ENTITY.mapsShareUrl, ENTITY.mapsPlaceUrl, ENTITY.govtTourismUrl],
    touristType: ['家庭親子', '情侶', '長者', '攝影', 'Families', 'Couples'],
    // 評分來源為 Google 地標，本站僅同步顯示並標註查詢日期。
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: ENTITY.rating.value,
      bestRating: ENTITY.rating.bestRating,
      reviewCount: ENTITY.rating.reviewCount,
      ratingCount: ENTITY.rating.reviewCount,
    },
  };
}
