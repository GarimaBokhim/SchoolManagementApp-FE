"use client";

import { useState } from "react";
import MarksLedger from "./marksledger";

const gradeRows = [
  { roll: 1, name: "Bhupendra Regmi", grade: "A", gpa: "3.60", remarks: "Excellent" },
  { roll: 2, name: "Asmita Rai", grade: "B+", gpa: "3.20", remarks: "Very Good" },
  { roll: 3, name: "Aashish Ghimire", grade: "B", gpa: "2.80", remarks: "Good" },
  { roll: 4, name: "Alisha BK", grade: "A-", gpa: "3.40", remarks: "Very Good" },
];

function GradeLedger() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-800">Grade Ledger</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of student grades for the selected examination.
        </p>
      </div>
      <div className="overflow-x-auto p-4">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <th className="border-b px-4 py-3 text-left">Roll</th>
              <th className="border-b px-4 py-3 text-left">Student Name</th>
              <th className="border-b px-4 py-3 text-center">Grade</th>
              <th className="border-b px-4 py-3 text-center">GPA</th>
              <th className="border-b px-4 py-3 text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {gradeRows.map((row) => (
              <tr key={row.roll} className="border-b border-slate-100 hover:bg-sky-50">
                <td className="px-4 py-3">{row.roll}</td>
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 text-center font-bold text-sky-700">{row.grade}</td>
                <td className="px-4 py-3 text-center">{row.gpa}</td>
                <td className="px-4 py-3">{row.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AcademicRecordsTabs() {
  const [activeTab, setActiveTab] = useState<"marks" | "grade">("marks");

  return (
    <div className="p-4">
      <div className="mb-4 flex gap-1 rounded-t-xl bg-sky-100 px-4 pt-3">
        <button
          type="button"
          onClick={() => setActiveTab("marks")}
          className={`px-6 py-2 text-sm font-medium transition-colors ${
            activeTab === "marks"
              ? "border-b-2 border-sky-700 font-semibold text-sky-700"
              : "rounded-sm text-slate-600 hover:bg-sky-200"
          }`}
        >
          Marks Ledger
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("grade")}
          className={`px-6 py-2 text-sm font-medium transition-colors ${
            activeTab === "grade"
              ? "border-b-2 border-sky-700 font-semibold text-sky-700"
              : "rounded-sm text-slate-600 hover:bg-sky-200"
          }`}
        >
          Grade Ledger
        </button>
      </div>

      <div className="min-h-[60vh] rounded-b-xl border border-slate-200 bg-slate-50 p-3">
        {activeTab === "marks" ? <MarksLedger /> : <GradeLedger />}
      </div>
    </div>
  );
}
