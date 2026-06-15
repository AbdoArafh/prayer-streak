import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";

export const ALEXANDRIA_COORDS = new Coordinates(31.2001, 29.9187);

export const getPrayerTimes = (date: Date = new Date()) => {
  const params = CalculationMethod.Egyptian();
  const prayerTimes = new PrayerTimes(ALEXANDRIA_COORDS, date, params);
  
  return {
    fajr: prayerTimes.fajr,
    dhuhr: prayerTimes.dhuhr,
    asr: prayerTimes.asr,
    maghrib: prayerTimes.maghrib,
    isha: prayerTimes.isha,
  };
};

export const PRAYER_NAMES = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type PrayerName = typeof PRAYER_NAMES[number];
