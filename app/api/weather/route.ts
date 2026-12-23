import { site } from "@/config/site";

// Current weather for the visitor's rough area. The area comes from the
// hosting platform's location headers, so the browser is never asked for a
// location. Weather comes from the US National Weather Service, which is free
// and needs no key. Outside the US, or on any failure, it answers with nothing.

const AGENT = `${site.crawler.name}/1.0 (+${site.url})`;
const SERVICE = "https://api.weather.gov/";

async function getJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, { headers: { "user-agent": AGENT, accept: "application/geo+json" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
    return response.ok ? ((await response.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// Never cache an empty answer, so one slow lookup does not hide the weather for long.
function none(why: string): Response {
  console.warn(`weather: ${why}`);
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}

export async function GET(request: Request): Promise<Response> {
  const lat = Number(request.headers.get("x-vercel-ip-latitude"));
  const lon = Number(request.headers.get("x-vercel-ip-longitude"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return none("no location from the host");
  if (request.headers.get("x-vercel-ip-country") !== "US") return none("visitor is outside the US");

  // Round the position so the lookup is for an area, not an address.
  const pointUrl = `${SERVICE}points/${lat.toFixed(2)},${lon.toFixed(2)}`;
  const point = (await getJson(pointUrl)) ?? (await getJson(pointUrl));
  const hourlyUrl = (point?.properties as Record<string, unknown> | undefined)?.forecastHourly;
  if (typeof hourlyUrl !== "string" || !hourlyUrl.startsWith(SERVICE)) return none("no forecast area for this location");
  const hourly = (await getJson(hourlyUrl)) ?? (await getJson(hourlyUrl));
  const periods = (hourly?.properties as Record<string, unknown> | undefined)?.periods;
  const now = Array.isArray(periods) ? (periods[0] as Record<string, unknown> | undefined) : undefined;
  if (!now || typeof now.temperature !== "number") return none("the forecast had no current hour");

  let place = "";
  try {
    place = decodeURIComponent(request.headers.get("x-vercel-ip-city") ?? "");
  } catch {
    place = "";
  }
  return Response.json(
    { place: place.slice(0, 60), temperature: now.temperature, unit: now.temperatureUnit === "C" ? "C" : "F", summary: String(now.shortForecast ?? "").slice(0, 40) },
    { headers: { "cache-control": "private, max-age=900" } },
  );
}
