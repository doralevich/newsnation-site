// Current weather for the visitor's rough area. The area comes from the
// hosting platform's location headers, so the browser is never asked for a
// location. Weather comes from the US National Weather Service, which is free
// and needs no key. Outside the US, or on any failure, it answers with nothing
// and the page simply shows no weather.

const AGENT = "NewsNation.ai (https://newsnation.ai)";

async function getJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, { headers: { "user-agent": AGENT, accept: "application/geo+json" }, signal: controller.signal });
    return response.ok ? await response.json() : null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  const lat = Number(req.headers["x-vercel-ip-latitude"]);
  const lon = Number(req.headers["x-vercel-ip-longitude"]);
  const country = req.headers["x-vercel-ip-country"];
  const none = (why) => {
    // Never cache an empty answer, so one slow lookup does not hide the weather for long.
    console.warn(`weather: ${why}`);
    res.setHeader("cache-control", "no-store");
    res.status(204).end();
  };
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return none("no location from the host");
  if (country !== "US") return none("visitor is outside the US");
  try {
    // Round the position so the lookup is for an area, not an address.
    const pointUrl = `https://api.weather.gov/points/${lat.toFixed(2)},${lon.toFixed(2)}`;
    const point = (await getJson(pointUrl)) || (await getJson(pointUrl));
    const hourlyUrl = point && point.properties && point.properties.forecastHourly;
    if (typeof hourlyUrl !== "string" || !hourlyUrl.startsWith("https://api.weather.gov/")) return none("no forecast area for this location");
    const hourly = (await getJson(hourlyUrl)) || (await getJson(hourlyUrl));
    const now = hourly && hourly.properties && hourly.properties.periods && hourly.properties.periods[0];
    if (!now || typeof now.temperature !== "number") return none("the forecast had no current hour");
    let place = "";
    try {
      place = decodeURIComponent(String(req.headers["x-vercel-ip-city"] || ""));
    } catch {
      place = "";
    }
    res.setHeader("cache-control", "private, max-age=900");
    res.status(200).json({
      place: place.slice(0, 60),
      temperature: now.temperature,
      unit: now.temperatureUnit === "C" ? "C" : "F",
      summary: String(now.shortForecast || "").slice(0, 40),
    });
  } catch (error) {
    none(error && error.name === "AbortError" ? "the weather service timed out" : "the weather service could not be read");
  }
};
