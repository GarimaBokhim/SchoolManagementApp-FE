"use client";

import { useEffect, useState } from "react";
import { Eye, Settings2 } from "lucide-react";
import toast from "react-hot-toast";
import { jwtDecode } from "jwt-decode";
import {
  useGetPreviousReadingDisplay,
  useUpdatePreviousReadingDisplay,
} from "../hooks";

type SchoolTokenClaims = {
  SchoolId?: string;
  schoolId?: string;
};

export default function GeneralSetUpForm() {
  const [schoolId, setSchoolId] = useState("");
  const [isTokenChecked, setIsTokenChecked] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const token = window.localStorage.getItem("token");
      if (token) {
        try {
          const claims = jwtDecode<SchoolTokenClaims>(token);
          setSchoolId(claims.SchoolId ?? claims.schoolId ?? "");
        } catch (error) {
          console.error("Could not read the school ID from the token.", error);
        }
      }
      setIsTokenChecked(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const {
    data: setting,
    isLoading,
    isError,
  } = useGetPreviousReadingDisplay(schoolId);
  const updateSetting = useUpdatePreviousReadingDisplay();
  const isPreviousReadingDisplay = setting?.isPreviousReadingDisplay ?? false;

  const handleToggle = async () => {
    if (!schoolId || !setting) {
      toast.error("School settings are not available.");
      return;
    }

    try {
      const nextValue = !isPreviousReadingDisplay;
      await updateSetting.mutateAsync({
        schoolId,
        isPreviousReadingDisplay: nextValue,
      });
      toast.success("Previous reading setting updated.");
    } catch {
      toast.error("Unable to update previous reading setting.");
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-zinc-700">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <Settings2 size={20} />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              General Setup
            </h1>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 transition-colors hover:border-sky-200 dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <Eye size={21} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                  Display Previous Reading
                </h2>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="Display previous reading"
              aria-checked={isPreviousReadingDisplay}
              onClick={handleToggle}
              disabled={
                isLoading ||
                isError ||
                !schoolId ||
                updateSetting.isPending ||
                !setting
              }
              className={`relative inline-flex h-8 w-14 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                isPreviousReadingDisplay
                  ? "bg-sky-600"
                  : "bg-slate-300 dark:bg-zinc-600"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                  isPreviousReadingDisplay ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {isLoading && (
          <p className="mt-3 text-sm text-slate-500">Loading school setting...</p>
        )}
        {isError && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            Could not load the previous reading setting.
          </p>
        )}
        {isTokenChecked && !schoolId && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            School ID is unavailable in the authentication token.
          </p>
        )}
      </div>
    </div>
  );
}
