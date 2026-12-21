/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { BriefcaseBusiness, CreditCard, User } from "lucide-react";
import StatCard from "../components/StatCard";
import BarChartSection from "../components/BarChart";
import SchoolInfoCard from "../components/SchoolCard";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGetAllNotices } from "../../notice/hooks";
import { useGetAllStudents } from "../../(StudentManagement)/Student/hooks";
import { useGetAllAcademicTeams } from "../../(Staff)/AcademicStaff/hooks";
import { useGetAllSchool } from "@/app/admin/Setup/School/hooks";
import QuickActions from "../components/quickActions";
import EventSchedule from "../../(StudentManagement)/curricularActivities/pages/schedulePage/EventSchedule";
import { useGetTotalFeeDetails } from "../../schoolFee/_StudentFee/hooks";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/components/translate/locale";

const Dashboard: React.FC = () => {
  const { t, i18n } = useTranslation("dashboard");
  const [schoolId, setSchoolId] = useState("");
  const [dashboardUser, setDashboardUser] = useState<{
    username: string;
    role: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useRouter();

  const { data: allNotice, isLoading: noticesLoading } = useGetAllNotices();
  const { data: students, isLoading: studentsLoading } = useGetAllStudents();
  const { data: staffs, isLoading: staffsLoading } = useGetAllAcademicTeams();
  const { isLoading: schoolLoading } = useGetAllSchool();
  const { data: feeDetails, isLoading: feeDetailsLoading } = useGetTotalFeeDetails();
  const locale = getIntlLocale(i18n.language);

  const formatNoticeDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat(locale, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(date);
  };

  useEffect(() => {
    const userDetailsString = localStorage.getItem("userDetails");

    if (userDetailsString) {
      try {
        const parsed = JSON.parse(userDetailsString);
        setSchoolId(parsed.schoolId || "");
        setDashboardUser({
          username:
            typeof parsed.username === "string" ? parsed.username.trim() : "",
          role: typeof parsed.role === "string" ? parsed.role : "",
        });
      } catch (e) {
        console.error("Failed to parse userDetails", e);
      }
    }

    const token = localStorage.getItem("token");
    if (!token) navigate.push("/");

    setIsLoading(false);
  }, [navigate]);

  if (
    isLoading ||
    studentsLoading ||
    staffsLoading ||
    schoolLoading ||
    noticesLoading ||
    feeDetailsLoading
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div
          role="status"
          aria-label={t("loading")}
          className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400"
        />
      </div>
    );
  }

  const cards = [
    {
      cardHead: t("stats.totalFeeAmount"),
      cardStats: String(feeDetails?.totalFeeAmount ?? 0),
      cardStyle: "!bg-blue-500/30",
      cardStatUnit: t("stats.currency"),
      cardIcon: <BriefcaseBusiness className="text-blue-400 text-4xl" />,
    },
    {
      cardHead: t("stats.feeCollected"),
      cardStats: String(feeDetails?.totalFeeCollected ?? 0),
      cardStyle: "!bg-emerald-500/30",
      cardStatUnit: t("stats.currency"),
      cardIcon: <CreditCard className="text-emerald-400 text-4xl" />,
    },
    {
      cardHead: t("stats.dueAmount"),
      cardStats: String(feeDetails?.totalDueAmount ?? 0),
      cardStyle: "!bg-red-500/30",
      cardStatUnit: t("stats.currency"),
      cardIcon: <CreditCard className="text-red-400 text-4xl" />,
    },
    {
      cardHead: t("stats.totalStudents"),
      cardStats: String(students?.TotalItems ?? 0),
      cardIcon: <User className="text-green-400 text-4xl" />,
    },
    {
      cardHead: t("stats.totalStaffs"),
      cardStats: String(staffs?.TotalItems ?? 0),
      cardStyle: "!bg-orange-500/30",
      cardIcon: <BriefcaseBusiness className="text-orange-400 text-4xl" />,
    },
  ];

  return (
    <div className="min-h-full min-w-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-100">
      <div className="mx-auto flex w-full min-w-0 max-w-[1600px] flex-col gap-5 p-4 sm:p-6">
        {schoolId && (
          <SchoolInfoCard
            schoolId={schoolId}
            username={dashboardUser?.username}
            role={dashboardUser?.role}
          />
        )}

        {!schoolId && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
            <p>{t("school.noSchoolSelected")}</p>
          </div>
        )}

        <QuickActions />
        <StatCard cards={cards} />

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-10">
          <section
            className="min-w-0 xl:col-span-7"
            aria-label={t("schoolActivity")}
          >
            <BarChartSection />
          </section>

          <section className="flex min-h-[380px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-3 xl:max-h-[420px]">
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
              {t("notices.title")}
            </h2>
            <div className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {allNotice && allNotice.length > 0 ? (
                allNotice.slice(0, 5).map((n, i) => (
                  <article key={i} className="py-4 first:pt-2 last:pb-1">
                    <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {n.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-400">
                      {n.shortDescription}
                    </p>
                    <span className="mt-2 block break-all text-xs text-slate-400 dark:text-slate-500">
                      {formatNoticeDate(n.createdAt)}
                    </span>
                  </article>
                ))
              ) : (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t("notices.empty")}
                </p>
              )}
            </div>
          </section>
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            {t("eventSchedule.title")}
          </h2>
          <div className="h-[500px] overflow-auto rounded-xl border border-slate-100 dark:border-slate-800">
            <EventSchedule />
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;