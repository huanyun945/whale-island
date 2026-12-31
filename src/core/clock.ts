import { requireRule } from "./movement";
export const skies = ["晴天", "多云", "小雨"] as const;
export type Clock = {
  minutes: number;
  weather: (typeof skies)[number];
  nextWeather: number;
  seed: number;
  paused: boolean;
  clearedAt?: number;
};
export const initialClock = (): Clock => ({
  minutes: 360,
  weather: skies[0] as (typeof skies)[number],
  nextWeather: 600,
  seed: 70913,
  paused: false,
});
export function clockView(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  return {
    day: 1 + Math.floor(minutes / 1440),
    time: [hour, minutes % 60].map((n) => String(n).padStart(2, "0")).join(":"),
    phase:
      hour < 6 || hour >= 20
        ? "夜晚"
        : hour < 10
          ? "清晨"
          : hour < 17
            ? "白天"
            : "黄昏",
  };
}
export function random(c: Clock) {
  c.seed = (Math.imul(c.seed, 1664525) + 1013904223) >>> 0;
  return c.seed / 4294967296;
}
export function advance(
  c: Clock,
  cost: number,
  onSpan?: (weather: Clock["weather"], minutes: number) => void,
) {
  requireRule(!c.paused, "WORLD_PAUSED", "世界已暂停");
  requireRule(
    Number.isSafeInteger(cost) && cost >= 0 && cost <= 1440,
    "INVALID_TIME",
    "时间超出范围",
  );
  const end = c.minutes + cost;
  while (end >= c.nextWeather) {
    if (c.nextWeather > c.minutes)
      onSpan?.(c.weather, c.nextWeather - c.minutes);
    c.minutes = c.nextWeather;
    const before = c.weather;
    c.weather =
      skies[(skies.indexOf(c.weather) + 1 + Math.floor(random(c) * 2)) % 3];
    c.clearedAt =
      before === "小雨" && c.weather === "晴天" ? c.nextWeather : undefined;
    c.nextWeather += 180 + Math.floor(random(c) * 180);
  }
  if (end > c.minutes) onSpan?.(c.weather, end - c.minutes);
  c.minutes = end;
}
