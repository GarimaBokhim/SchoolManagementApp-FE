"use client";

import { useGetSchoolById } from "@/app/admin/Setup/School/hooks";
import { LocateIcon, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/components/translate/locale";
import { transliterateNepali } from "@/components/translate/transliterateNepali";
import DashboardGreeting from "@/components/dashboard/DashboardGreeting";

type Props = {
  schoolId: string;
  username?: string;
  role?: string;
};

/**
 * Returns the backend root URL.
 *
 * Example:
 * https://elitespacenepal.premiumasp.net/swagger/index.html
 * becomes:
 * https://elitespacenepal.premiumasp.net
 */
const getApiBaseUrl = (): string => {
  const envBase = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!envBase) {
    return "";
  }

  try {
    const url = new URL(envBase);

    // Remove Swagger path if it exists
    url.pathname = "";
    url.search = "";
    url.hash = "";

    return url.toString().replace(/\/$/, "");
  } catch {
    return envBase
      .replace(/\/swagger\/index\.html\/?$/i, "")
      .replace(/\/+$/, "");
  }
};

const resolveImageUrl = (
  url?: string | null
): string | null => {
  if (
    !url ||
    url === "-" ||
    url === "string" ||
    url.trim() === ""
  ) {
    return null;
  }

  const value = url.trim();

  // Already an absolute URL
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Remove leading slashes
  const cleanPath = value.replace(/^\/+/, "");

  const base = getApiBaseUrl();

  if (!base) {
    return `/${cleanPath}`;
  }

  return `${base}/${cleanPath}`;
};

export default function SchoolInfoCard({
  schoolId,
  username,
  role,
}: Props) {
  const { t, i18n } = useTranslation("dashboard");
  const [logoFailed, setLogoFailed] = useState(false);
  const {
    data: schoolData,
    isLoading,
  } = useGetSchoolById(schoolId || null);

  const logoUrl = resolveImageUrl(
    schoolData?.imageUrl
  );
  const establishedYear = new Intl.NumberFormat(getIntlLocale(i18n.language), {
    useGrouping: false,
  }).format(2065);
  const localizeSchoolValue = (value?: string | null) => {
    if (!value) return "—";
    return i18n.language.startsWith("ne")
      ? transliterateNepali(value)
      : value;
  };
  const schoolName = localizeSchoolValue(schoolData?.name);



  if (isLoading) {
    return (
      <div className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 p-5 shadow-md dark:from-slate-800 dark:to-slate-800 sm:p-6">
        <div className="grid animate-pulse grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-5">
          <div className="h-20 w-20 shrink-0 rounded-full bg-white/20 sm:h-24 sm:w-24 md:row-span-2" />
          <div className="h-7 w-48 max-w-full rounded-lg bg-white/20" />
          <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 md:col-span-1 md:col-start-2">
            <div className="h-4 w-20 rounded bg-white/15" />
            <div className="h-4 w-36 rounded bg-white/15" />
            <div className="h-4 w-24 rounded bg-white/15" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 p-5 text-white shadow-md dark:from-slate-800 dark:to-slate-800 sm:p-6">
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-5 md:grid-cols-[6rem_minmax(0,1fr)] xl:grid-cols-[6rem_minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/30 bg-white/15 p-1 sm:h-24 sm:w-24 md:row-span-2">
          {logoUrl && !logoFailed ? (
            <img
              src={logoUrl}
              alt={t("school.logoAlt")}
              className="h-full w-full rounded-full object-cover"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span className="text-2xl font-bold tracking-wide text-white">
              {schoolName === "—" ? "S" : schoolName.charAt(0)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-bold tracking-tight sm:text-[28px]">
            {schoolName}

            <span className="mt-2 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 sm:ml-3 sm:mt-0 sm:align-middle">
              {t("school.established", { year: establishedYear })}
            </span>
          </h2>

        </div>

        <div className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 md:col-span-1 md:col-start-2">
          <div className="flex min-w-0 items-center gap-2">
            <LocateIcon className="h-4 w-4 shrink-0 text-blue-100" />
            <span className="break-words text-base font-medium leading-5 text-white/95">
              {localizeSchoolValue(schoolData?.address)}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-blue-100" />
            <span className="break-all text-base font-medium leading-5 text-white/95">
              {schoolData?.email ?? "—"}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-blue-100" />
            <span className="whitespace-nowrap text-base font-medium leading-5 text-white/95">
              {schoolData?.contactNumber ?? "—"}
            </span>
          </div>
        </div>

        <DashboardGreeting
          username={username}
          role={role}
          className="col-span-2 justify-start border-t border-white/20 pt-3 md:col-start-1 xl:col-span-1 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:self-center xl:border-l xl:border-t-0 xl:pt-1 xl:pl-4"
        />
      </div>
    </section>
  );
}