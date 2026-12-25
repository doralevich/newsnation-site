"use client";

import { useEffect, useState } from "react";

type Weather = { place: string; temperature: number; unit: string; summary: string };

// The visitor's own date and time. Empty until the page is running in the
// browser, because the server does not know the visitor's time zone.
export function MastDate() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="min-h-5 text-xs sm:text-sm" data-testid="mast-date">
      {now ? (
        <>
          <span className="font-semibold">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
          <span className="text-muted"> {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}<span className="hidden sm:inline"> your time</span></span>
        </>
      ) : null}
    </p>
  );
}

// Local weather for visitors in the United States. Shows nothing when the
// weather service has no answer.
export function MastWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/weather")
      .then((response) => (response.status === 200 ? response.json() : null))
      .then((data: Weather | null) => {
        if (live && data && typeof data.temperature === "number") setWeather(data);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="flex min-h-10 flex-col text-right text-xs text-muted sm:text-sm" data-testid="mast-weather">
      {weather ? (
        <>
          <span className="font-semibold text-ink">{weather.place || "Your weather"}</span>
          <span>
            {Math.round(weather.temperature)}&deg;{weather.unit}
            {weather.summary ? `, ${weather.summary}` : ""}
          </span>
        </>
      ) : null}
    </div>
  );
}
