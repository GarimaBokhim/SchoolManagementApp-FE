import { format, formatDistanceToNow } from "date-fns";
import { adToBs } from "@sbmdkl/nepali-date-converter";

const nepaliMonths = [
  "बैशाख",
  "जेठ",
  "असार",
  "साउन",
  "भदौ",
  "असोज",
  "कार्तिक",
  "मंसिर",
  "पुस",
  "माघ",
  "फागुन",
  "चैत",
];
const nepaliWeekdays = [
  "आइतबार",
  "सोमबार",
  "मंगलबार",
  "बुधबार",
  "बिहीबार",
  "शुक्रबार",
  "शनिबार",
];
const nepaliNumberFormat = new Intl.NumberFormat("ne-NP");

const isNepali = (language: string) => language.startsWith("ne");

const formatNepaliDateTime = (date: Date) => {
  const adDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  const [year, month, day] = adToBs(adDate).split("-").map(Number);
  const time = new Intl.DateTimeFormat("ne-NP", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return `${nepaliWeekdays[date.getDay()]}, ${nepaliNumberFormat.format(day)} ${nepaliMonths[month - 1]} ${nepaliNumberFormat.format(year)}, ${time}`;
};

export const formatAnnouncementTime = (date: string, language = "en") => {
  const parsedDate = new Date(date);
  return isNepali(language)
    ? formatNepaliDateTime(parsedDate)
    : format(parsedDate, "MMM d, yyyy, h:mm a");
};

export const formatTimeAgo = (date: string, language = "en") => {
  if (isNepali(language)) {
    const secondsFromNow = (new Date(date).getTime() - Date.now()) / 1000;
    const absoluteSeconds = Math.abs(secondsFromNow);
    const units: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
      { unit: "year", seconds: 365 * 24 * 60 * 60 },
      { unit: "month", seconds: 30 * 24 * 60 * 60 },
      { unit: "week", seconds: 7 * 24 * 60 * 60 },
      { unit: "day", seconds: 24 * 60 * 60 },
      { unit: "hour", seconds: 60 * 60 },
      { unit: "minute", seconds: 60 },
      { unit: "second", seconds: 1 },
    ];
    const { unit, seconds } =
      units.find((item) => absoluteSeconds >= item.seconds) ?? units[units.length - 1];
    return new Intl.RelativeTimeFormat("ne-NP", { numeric: "auto" }).format(
      Math.round(secondsFromNow / seconds),
      unit,
    );
  }

  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
  });
};