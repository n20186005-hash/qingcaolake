const maintenance = 'https://www.hsinchusmile.com.tw/2026/03/27/竹市府清除青草湖水域漂浮植物與雜草/';
const cityTourism = 'https://tourism.hccg.gov.tw/guide/attractions?item=3537';

interface Landmark {
  address: string;
  access: string;
  contact: string;
  source: string;
  review?: { score: string; count: number; source: string; label: string; date: string };
}

export const LAKE_LANDMARKS: Record<string, Landmark> = {
  'yingyue-bridge': {
    address: '新竹市東區青草湖',
    access: '沿湖岸步道前往，橋面通行依現場管制。',
    contact: '湖域清理與巡查由新竹市政府養護工程處辦理。',
    source: maintenance,
  },
  'yufei-island': {
    address: '新竹市東區青草湖',
    access: '由映月橋步行上島，遇橋面管制時可在湖岸賞景。',
    contact: '湖域清理與巡查由新竹市政府養護工程處辦理。',
    source: maintenance,
  },
  'fenghuang-bridge': {
    address: '新竹市東區青草湖',
    access: '循環湖步道前往，橋面通行依現場管制。',
    contact: '湖域清理與巡查由新竹市政府養護工程處辦理。',
    source: maintenance,
  },
  'lingyin-temple': {
    address: '新竹市東區明湖路1135號',
    access: '走上坡道路至寺前，入殿依寺方開放及參拜動線。',
    contact: '寺院參觀與參拜事宜向青草湖靈隱寺詢問。',
    source: 'https://god.novice.tw/temple/青草湖靈隱寺-新竹市東區',
    review: {
      score: '4.3', count: 455, label: '萬神錄', date: '頁面查閱 2026/12/10',
      source: 'https://god.novice.tw/temple/青草湖靈隱寺-新竹市東區',
    },
  },
  'minghu-park': {
    address: '新竹市東區明湖路775巷28號',
    access: '可經公園步道與青草湖串遊，設施使用依園內公告。',
    contact: '公園設施與環境事宜可向新竹市政府反映。',
    source: 'https://kids.hccg.gov.tw/resources-detail.php?id=JCU2IyE%3D',
    review: {
      score: '4.2', count: 544, label: 'SwipePoint', date: '來源更新 2026/07/04',
      source: 'https://hsinchucounty.swipepoint.app/attractions.php?category=Park&city=hsinchu_city',
    },
  },
  memorial: {
    address: '新竹市東區青草湖',
    access: '沿環湖支線上坡前往，依現場指標及步道狀況通行。',
    contact: '青草湖風景區遊憩資訊可洽新竹市政府城市行銷處。',
    source: cityTourism,
  },
  'water-recreation-center': {
    address: '新竹市東區明湖路1075巷82號',
    access: '從湖岸步道前往；報到、費用與開放時段依當日營運公告。',
    contact: '水域遊憩公告由新竹市政府城市行銷處發布，現場報到請洽活動櫃台。',
    source: 'https://dep-tourism.hccg.gov.tw/ch/home.jsp?dataserno=202303300004&id=16&mcustomize=municipalnews_view.jsp',
    review: {
      score: '4.5', count: 67, label: 'GoPenghu', date: '頁面查閱 2026/12/10',
      source: 'https://gopenghu.org.tw/新竹市東區/青草湖水域遊憩中心/',
    },
  },
};
