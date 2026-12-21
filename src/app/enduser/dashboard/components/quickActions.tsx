"use client";

import React, { useState } from "react";
import {
  Plus,
  FileText,
  Calendar,
  CalendarDays,
  Users,
  CreditCard
} from "lucide-react";
import AddStudentForm from "../../(StudentManagement)/Student/_components/AddStudentForm";
import { IStudent } from "../../(StudentManagement)/Student/types/IStudents";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

const QuickActions = () => {
  const { t } = useTranslation("dashboard");
  const form = useForm<IStudent>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const router = useRouter();

  const actions = [
    {
      icon: Plus,
      label: t("quickActions.addStudent"),
      color: "bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
      route: null, // Modal opens instead of navigation
      onClick: () => setIsAddModalOpen(true),
    },
    {
      icon: CreditCard,
      label: t("quickActions.schoolFee"),
      color: "bg-teal-100 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300",
      route: "/enduser/schoolFee",
      onClick: () => router.push("/enduser/schoolFee"),
    },
    {
      icon: FileText,
      label: t("quickActions.attendanceReport"),
      color: "bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
      route: "/enduser/attendanceReport",
      onClick: () => router.push("/enduser/attendanceReport"),
    },
    {
      icon: Calendar,
      label: t("quickActions.exams"),
      color: "bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
      route: "/enduser/Exam",
      onClick: () => router.push("/enduser/Exam"),
    },
    {
      icon: CalendarDays,
      label: t("quickActions.events"),
      color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300",
      route: "/enduser/miscellaneous/Events",
      onClick: () => router.push("/enduser/miscellaneous/Events"),
    },
    {
      icon: Users,
      label: t("quickActions.studentsList"),
      color: "bg-rose-100 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",
      route: "/enduser/Student",
      onClick: () => router.push("/enduser/Student"),
    },
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        {t("quickActions.title")}
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={action.onClick}
              className="group flex min-h-28 flex-col items-start justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-800 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-900"
            >
              <div
                className={`rounded-lg p-2.5 transition-transform duration-200 group-hover:scale-105 ${action.color}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="mt-4 text-sm font-semibold leading-5 text-slate-700 dark:text-slate-200">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex ml-12 md:ml-64 sm:ml-16 xs:ml-0 justify-center">
          <div className="bg-white dark:bg-gray-800 w-full h-full p-6 relative overflow-auto">
            <AddStudentForm
              form={form}
              onClose={() => setIsAddModalOpen(false)}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default QuickActions;