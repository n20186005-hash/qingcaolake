import type { APIRoute } from 'astro';
import { getWeatherReport, WEATHER_CACHE_SECONDS } from '../../lib/weather';

// 由伺服器端取得、於邊緣節點快取後再回傳，前端不需要知道資料怎麼來。
export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const { report } = await getWeatherReport();
    return Response.json(report, {
      headers: {
        'Cache-Control': `public, max-age=${WEATHER_CACHE_SECONDS}, s-maxage=${WEATHER_CACHE_SECONDS}, stale-while-revalidate=${WEATHER_CACHE_SECONDS * 2}`,
      },
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        message: 'weather endpoint failed',
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return Response.json(
      { error: 'weather_unavailable' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
};
