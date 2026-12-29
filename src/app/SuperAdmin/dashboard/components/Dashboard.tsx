"use client";
import { Box, CircuitBoard, School, User, UserCog } from "lucide-react";
import StatCard from "./StatCard";
import BarChartSection from "./BarChart";
import PieChartSection from "./PieChart";
import DashboardGreeting from "@/components/dashboard/DashboardGreeting";
import { useTranslation } from "react-i18next";
import { localizeSchoolText } from "@/components/translate/transliterateNepali";

const Dashboard: React.FC = () => {
  const { t, i18n } = useTranslation("dashboard");
  return (
    <div className=" bg-[#FBFBFB] dark:bg-[#0A0A0A] ">
      <div className="px-6 py-4 flex flex-col gap-4">
        <div className="dashboard-banner relative rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-3">
            <DashboardGreeting className="justify-start lg:col-start-3" />
          </div>
        </div>
        <div className="lg:w-full flex-none">
          <StatCard
            cards={[
              {
                cardHead: t("dashboardOverview.totalModules"),
                cardStats: "12",
                cardIcon: <CircuitBoard className="text-green-400 text-4xl" />,
              },
              {
                cardHead: t("dashboardOverview.totalSubmodules"),
                cardStats: "8",
                cardStyle: "!bg-orange-500/30",
                cardIcon: <Box className="text-orange-400 text-4xl" />,
              },
              {
                cardHead: t("dashboardOverview.totalRole"),
                cardStats: "5",
                cardStyle: "!bg-blue-500/30",
                cardIcon: <UserCog className="text-blue-400 text-4xl" />,
              },
              {
                cardHead: t("dashboardOverview.totalUser"),
                cardStats: "5",
                cardStyle: "!bg-red-500/30",
                cardIcon: <User className="text-red-400 text-4xl" />,
              },
              {
                cardHead: t("dashboardOverview.totalInstitution"),
                cardStats: "5",
                cardStyle: "!bg-amber-500/30",
                cardIcon: <School className="text-amber-800 text-4xl" />,
              },
            ]}
          />
        </div>
        <div className="lg:w-full  flex space-x-6 h-[28rem]">
          <div className="w-[70%]">
            <BarChartSection />
          </div>
          <div className="w-[30%]">
            <PieChartSection />
          </div>
        </div>
        <div className="lg:w-full flex space-x-6 h-[20rem] ">
          <div className="w-[40%] ">
            <div className="relative h-full">
              <div className="relative h-full bg-white dark:bg-[#171717] backdrop-blur-sm p-8 rounded-2xl border border-[#4e97f1]">
                <div className="flex items-center justify-start gap-3 mb-6">
                  <h3 className="text-lg font-bold text-[#227ded] tracking-wider">
                    {t("dashboardOverview.packageType").toUpperCase()}
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="bg-white/10 rounded-xl p-4 border border-[#4e97f1] ">
                      <p className="text-xs  uppercase tracking-wide mb-1">
                        {t("dashboardOverview.premium")}
                      </p>
                      <p className="text-2xl font-mono font-bold text-[#4e97f1] animate-pulse">
                        5
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4 border border-[#4e97f1]  mt-2">
                      <p className="text-xs  uppercase tracking-wide mb-1">
                        {t("dashboardOverview.basic")}
                      </p>
                      <p className="text-2xl font-mono font-bold text-emerald-400">
                        10
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="bg-white/10 rounded-xl p-4 border border-[#4e97f1]">
                      <p className="text-xs  uppercase tracking-wide mb-1">
                        {t("dashboardOverview.gold")}
                      </p>
                      <p className="text-2xl font-mono font-bold text-yellow-400">
                        4
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4 border border-[#4e97f1] mt-2">
                      <p className="text-xs  uppercase tracking-wide mb-1">
                        {t("dashboardOverview.silver")}
                      </p>
                      <p className="text-2xl font-mono font-bold text-red-400">
                        20
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-[60%]">
            <div className="relative h-full">
              <div className="relative h-full dark:bg-[#171717] bg-white backdrop-blur-sm p-8 rounded-2xl border border-[#4e97f1]">
                <div className="flex items-center justify-start gap-3 mb-6">
                  <h3 className="text-lg font-bold text-[#4e97f1] tracking-wider">
                    {t("dashboardOverview.recentActivities").toUpperCase()}
                  </h3>
                </div>
                <div className="max-h-[12rem] overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-[#e6f0ff]">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-[#4e97f1] uppercase tracking-wider">
                          {t("dashboardOverview.activity")}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-[#4e97f1] uppercase tracking-wider">
                          {t("dashboardOverview.time")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 dark:bg-[#353535]">
                      <tr className="hover:bg-[#f0f8ff] dark:hover:bg-gray-600  transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-white">
                          {t("dashboardOverview.purchaseNewFeature", { schoolName: localizeSchoolText("Reliance School", i18n.language) })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-200">
                          Oct 10, 2025
                        </td>
                      </tr>
                      <tr className="hover:bg-[#f0f8ff] transition-colors dark:hover:bg-gray-600 ">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-white">
                          {t("dashboardOverview.subscriptionExpiring", { schoolName: localizeSchoolText("Mother School", i18n.language) })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-200">
                          Oct 11, 2025
                        </td>
                      </tr>
                      <tr className="hover:bg-[#f0f8ff] transition-colors dark:hover:bg-gray-600 ">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-white">
                          {t("dashboardOverview.subscriptionStarted", { schoolName: localizeSchoolText("Sidhartha School", i18n.language) })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-200">
                          Oct 11, 2025
                        </td>
                      </tr>
                      <tr className="hover:bg-[#f0f8ff] transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-white">
                          {t("dashboardOverview.subscriptionExpiring", { schoolName: localizeSchoolText("Mother School", i18n.language) })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-200">
                          Oct 11, 2025
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
