"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CalendarDays, Clock3, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useTranslation } from "react-i18next";
import { adToBs } from "@sbmdkl/nepali-date-converter";
import { getIntlLocale } from "@/components/translate/locale";

type Props = {
  username?: string;
  role?: string;
  language?: "en" | "ne";
  className?: string;
};

const subscribeToUserDetails = (onStoreChange: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
};

const getUserDetailsSnapshot = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("userDetails");
};

const getServerUserDetailsSnapshot = () => null;

const getGreetingPeriod = (hour: number) => {
  if (hour < 5) return "night";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
};

const greetingIcons = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
  night: Moon,
};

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

const formatNepaliDate = (date: Date) => {
  const adDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  const [year, month, day] = adToBs(adDate).split("-").map(Number);

  return `${nepaliWeekdays[date.getDay()]}, ${nepaliNumberFormat.format(day)} ${nepaliMonths[month - 1]} ${nepaliNumberFormat.format(year)}`;
};

export default function DashboardGreeting({
  username,
  role,
  language,
  className = "",
}: Props) {
  const { i18n } = useTranslation("dashboard");
  const selectedLanguage =
    language ?? (i18n.language.startsWith("ne") ? "ne" : "en");
  const t = i18n.getFixedT(selectedLanguage, "dashboard");
  const [now, setNow] = useState(() => new Date());
  const storedUserDetails = useSyncExternalStore(
    subscribeToUserDetails,
    getUserDetailsSnapshot,
    getServerUserDetailsSnapshot
  );
  const storedUser = useMemo(() => {
    if (!storedUserDetails) return null;

    try {
      const parsed: unknown = JSON.parse(storedUserDetails);
      if (!parsed || typeof parsed !== "object") return null;

      const details = parsed as Record<string, unknown>;
      return {
        username:
          typeof details.username === "string" ? details.username.trim() : "",
        role: typeof details.role === "string" ? details.role : "",
      };
    } catch (error) {
      console.error("Failed to parse userDetails for dashboard greeting", error);
      return null;
    }
  }, [storedUserDetails]);

  const displayName = username ?? storedUser?.username;
  const displayRole = role ?? storedUser?.role;
  const isNepali = selectedLanguage === "ne";
  const greetingPeriod = getGreetingPeriod(now.getHours());
  const GreetingIcon = greetingIcons[greetingPeriod];
  const roleKey = displayRole?.toLowerCase().replace(/[\s_-]+/g, "") ?? "";

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timerId);
  }, []);

  const dateText = isNepali
    ? formatNepaliDate(now)
    : new Intl.DateTimeFormat(getIntlLocale(selectedLanguage), {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(now);
  const timeText = new Intl.DateTimeFormat(
    getIntlLocale(selectedLanguage),
    {
      hour: "numeric",
      minute: "2-digit",
    }
  ).format(now);

  return (
    <div className={`flex w-full min-w-0 items-center gap-3 text-white ${className}`}>
      <GreetingIcon
        className="h-7 w-7 shrink-0 text-blue-100"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <h3 className="break-words text-base font-semibold leading-5 text-white">
          {t(`greeting.${greetingPeriod}`)}, {displayName || t("greeting.user")}
        </h3>
        <p className="mt-1 text-sm text-blue-100">
          {t(`greeting.roles.${roleKey}`, {
            defaultValue: displayRole || t("greeting.defaultRole"),
          })}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-blue-50/90">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <time
              dateTime={now.toISOString()}
              aria-label={`${t("greeting.date")}: ${dateText}`}
            >
              {dateText}
            </time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            <time
              dateTime={now.toISOString()}
              aria-label={`${t("greeting.time")}: ${timeText}`}
            >
              {timeText}
            </time>
          </span>
        </div>
      </div>
    </div>
  );
}
