"use client";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

const modes = [
  { id: "attendance", labelKey: "activity.attendance" },
  { id: "revenue", labelKey: "activity.revenue" },
  { id: "income", labelKey: "activity.income" },
];

const timeRanges = [
  { id: "today", labelKey: "activity.today" },
  { id: "thisWeek", labelKey: "activity.thisWeek" },
  { id: "thisMonth", labelKey: "activity.thisMonth" },
  { id: "thisYear", labelKey: "activity.thisYear" },
];
const modeColors: Record<string, string[]> = {
  attendance: ["#34d399", "#10b981", "#059669", "#047857", "#065f46"],
  revenue: ["#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af"],
  income: ["#f472b6", "#ec4899", "#db2777", "#be185d", "#9d174d"],
};

export default function BarChartSection() {
  const { t } = useTranslation("dashboard");
  const [selectedMode, setSelectedMode] = useState(modes[0]);
  const [selectedTime, setSelectedTime] = useState(timeRanges[0]);

  const chartData = useMemo(() => {
    const period = (key: string) => t(`activity.periods.${key}`);

    switch (selectedMode.id) {
      case "attendance":
        if (selectedTime.id === "today") {
          return [
            { name: period("10am"), value: 30 },
            { name: period("12pm"), value: 45 },
            { name: period("2pm"), value: 20 },
            { name: period("4pm"), value: 60 },
          ];
        } else if (selectedTime.id === "thisWeek") {
          return [
            { name: period("mon"), value: 120 },
            { name: period("tue"), value: 150 },
            { name: period("wed"), value: 80 },
            { name: period("thu"), value: 170 },
            { name: period("fri"), value: 200 },
          ];
        } else if (selectedTime.id === "thisMonth") {
          return [
            { name: period("week1"), value: 500 },
            { name: period("week2"), value: 650 },
            { name: period("week3"), value: 420 },
            { name: period("week4"), value: 700 },
          ];
        } else {
          return [
            { name: period("q1"), value: 1200 },
            { name: period("q2"), value: 1450 },
            { name: period("q3"), value: 980 },
            { name: period("q4"), value: 1600 },
          ];
        }

      case "revenue":
        if (selectedTime.id === "today") {
          return [
            { name: period("10am"), value: 300 },
            { name: period("12pm"), value: 450 },
            { name: period("2pm"), value: 200 },
            { name: period("4pm"), value: 600 },
          ];
        } else if (selectedTime.id === "thisWeek") {
          return [
            { name: period("mon"), value: 1200 },
            { name: period("tue"), value: 1500 },
            { name: period("wed"), value: 800 },
            { name: period("thu"), value: 1700 },
            { name: period("fri"), value: 2000 },
          ];
        } else if (selectedTime.id === "thisMonth") {
          return [
            { name: period("week1"), value: 50002 },
            { name: period("week2"), value: 65000 },
            { name: period("week3"), value: 42000 },
            { name: period("week4"), value: 70021 },
          ];
        } else {
          return [
            { name: period("q1"), value: 120021 },
            { name: period("q2"), value: 145034 },
            { name: period("q3"), value: 98021 },
            { name: period("q4"), value: 160031 },
          ];
        }

      case "income":
        if (selectedTime.id === "thisMonth") {
          return [
            { name: period("week1"), value: 5000 },
            { name: period("week2"), value: 6500 },
            { name: period("week3"), value: 4200 },
            { name: period("week4"), value: 7000 },
          ];
        } else {
          return [
            { name: period("q1"), value: 12000 },
            { name: period("q2"), value: 14500 },
            { name: period("q3"), value: 9800 },
            { name: period("q4"), value: 16000 },
          ];
        }

      default:
        return [];
    }
  }, [selectedMode, selectedTime, t]);
  const colors = modeColors[selectedMode.id] ?? modeColors.attendance;

  return (
    <div className="flex h-full min-h-[380px] w-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      {/* Controls row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Listbox value={selectedMode} onChange={setSelectedMode}>
          <div className="relative">
            <ListboxButton className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              <span>{t(selectedMode.labelKey)}</span>
              <ChevronDown className="pointer-events-none size-4" />
            </ListboxButton>
            <ListboxOptions
              anchor="bottom"
              className="mt-2 shadow-xl rounded bg-white dark:bg-[#1f1f1f] z-10"
            >
              {modes.map((m) => (
                <ListboxOption
                  key={m.id}
                  value={m}
                  className="data-[focus]:bg-[#CCE3FC] dark:data-[focus]:bg-[#1e3a5f] rounded px-6 flex justify-center cursor-pointer text-sm p-1"
                >
                  {t(m.labelKey)}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </div>
        </Listbox>

        <Listbox value={selectedTime} onChange={setSelectedTime}>
          <div className="relative">
            <ListboxButton className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              <span>{t(selectedTime.labelKey)}</span>
              <ChevronDown className="pointer-events-none size-4" />
            </ListboxButton>
            <ListboxOptions
              anchor="bottom"
              className="mt-2 shadow-xl bg-white dark:bg-[#1f1f1f] z-10"
            >
              {timeRanges.map((range) => (
                <ListboxOption
                  key={range.id}
                  value={range}
                  className="data-[focus]:bg-[#CCE3FC] dark:data-[focus]:bg-[#1e3a5f] rounded px-6 flex justify-center cursor-pointer text-sm p-1"
                >
                  {t(range.labelKey)}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </div>
        </Listbox>
      </div>

      {/* Chart area */}
      <div className="mt-2 min-h-0 flex-1">
        <ChartContainer
          className="h-[290px] w-full sm:h-[320px]"
          config={{
            value: {
              label: t(selectedMode.labelKey),
              color: colors[0],
            },
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <ChartTooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<ChartTooltipContent />} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors[index % colors.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}