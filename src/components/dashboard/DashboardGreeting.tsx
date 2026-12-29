"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Moon,
  Palette,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { adToBs } from "@sbmdkl/nepali-date-converter";
import { getIntlLocale } from "@/components/translate/locale";

type Props = {
  username?: string;
  role?: string;
  language?: "en" | "ne";
  className?: string;
  showPalettePicker?: boolean;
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

const dashboardPalettes = {
  Orange: ["#c2410c", "#9a3412"],
  Green: ["#047857", "#065f46"],
  Blue: ["#2563eb", "#4338ca"],
  Purple: ["#7e22ce", "#581c87"],
  Sky: ["#0369a1", "#075985"],
} as const;

type DashboardPalette = keyof typeof dashboardPalettes;

const dashboardPaletteStorageKey = "dashboardPalette";
const dashboardPaletteChangeEvent = "dashboard-palette-change";

const isDashboardPalette = (
  palette: string | null
): palette is DashboardPalette =>
  palette !== null &&
  Object.prototype.hasOwnProperty.call(dashboardPalettes, palette);

const subscribeToDashboardPalette = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(dashboardPaletteChangeEvent, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(dashboardPaletteChangeEvent, onStoreChange);
  };
};

const getDashboardPaletteSnapshot = (): DashboardPalette => {
  const storedPalette = window.localStorage.getItem(dashboardPaletteStorageKey);
  return isDashboardPalette(storedPalette) ? storedPalette : "Blue";
};

const getServerDashboardPaletteSnapshot = (): DashboardPalette => "Blue";

const applyDashboardPalette = (palette: DashboardPalette) => {
  const [start, end] = dashboardPalettes[palette];
  const backgroundImage = `linear-gradient(110deg, ${start}, ${end})`;
  document.querySelectorAll<HTMLElement>(".dashboard-banner").forEach((banner) => {
    banner.style.backgroundImage = backgroundImage;
  });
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
  showPalettePicker = true,
}: Props) {
  const { i18n } = useTranslation("dashboard");
  const selectedLanguage =
    language ?? (i18n.language.startsWith("ne") ? "ne" : "en");
  const t = i18n.getFixedT(selectedLanguage, "dashboard");
  const [now, setNow] = useState(() => new Date());
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const selectedPalette = useSyncExternalStore(
    subscribeToDashboardPalette,
    getDashboardPaletteSnapshot,
    getServerDashboardPaletteSnapshot
  );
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

  useEffect(() => applyDashboardPalette(selectedPalette), [selectedPalette]);

  const selectPalette = (palette: DashboardPalette) => {
    window.localStorage.setItem(dashboardPaletteStorageKey, palette);
    applyDashboardPalette(palette);
    window.dispatchEvent(new Event(dashboardPaletteChangeEvent));
    setIsPaletteOpen(false);
  };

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
      {showPalettePicker && (
        <div className="absolute right-3 top-3 z-20">
            <button
              type="button"
              aria-label={t("palette.choose")}
              aria-expanded={isPaletteOpen}
              aria-haspopup="listbox"
              onClick={() => setIsPaletteOpen((open) => !open)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/40 bg-black/10 text-white shadow-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
            </button>
            {isPaletteOpen && (
              <div
                role="listbox"
                aria-label={t("palette.title")}
                className="absolute right-0 top-10 min-w-40 rounded-lg border border-slate-200 bg-white p-2 text-slate-800 shadow-xl"
              >
                {Object.entries(dashboardPalettes).map(([name, colors]) => {
                  const palette = name as DashboardPalette;
                  return (
                    <button
                      key={palette}
                      type="button"
                      role="option"
                      aria-selected={selectedPalette === palette}
                      onClick={() => selectPalette(palette)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                        }}
                        aria-hidden="true"
                      />
                      <span className="flex-1">
                        {t(`palette.options.${palette.toLowerCase()}`)}
                      </span>
                      {selectedPalette === palette && (
                        <Check
                          className="h-4 w-4 text-slate-600"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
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
