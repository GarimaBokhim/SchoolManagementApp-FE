"use client";

import { useMemo, useRef, useState } from "react";
import { Filter } from "lucide-react";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import ExportButtonForm from "@/components/Buttons/exportbuttonform";

const subjects = [
  "Nepali",
  "English",
  "Mathematics",
  "Science and Technology",
  "Social Studies",
  "Optional Mathematics",
  "Economics",
];

const subjectOptions = subjects.map((name, index) => ({
  id: `subject-${index + 1}`,
  name,
}));

const academicYears = ["2081/82", "2082/83", "2083/84"];
const examOptions = [
  { id: "exam-1", name: "First Terminal Examination" },
  { id: "exam-2", name: "Second Terminal Examination" },
  { id: "exam-3", name: "Final Examination" },
];
const classOptions = [
  { id: "class-10-a", name: "Class 10 - Section A" },
  { id: "class-10-b", name: "Class 10 - Section B" },
];

const studentNames = [
  "Bhupendra Regmi",
  "Asmita Rai",
  "Aashish Ghimire",
  "Alisha BK",
  "Bikash BK",
  "Dikson Gurng",
  "Danmala Khadka",
  "Dimpal Rangalagi",
  "Dip BK",
  "Dipesh Limbu",
  "Diphana Limbu",
  "Dipnila Rai",
  "Gandhan Shrestha",
  "Haripriya Karki",
  "Hira Dahal",
  "Jasbin Tamang",
  "Jeewan Adhikari",
  "Jivan Rai",
  "Kismat Bhwarkarma",
  "Laxmiya Bishwakarma",
  "Man Kumar BK",
  "Mamla Limbu",
  "Manisha Bhujel",
  "Mohan Basnet",
];

const staticMarks: Record<number, Record<string, number[]>> = {
  0: {
    Nepali: [28, 59, 0, 0, 87],
    English: [30, 70, 0, 0, 100],
  },
  1: { Nepali: [30, 60, 0, 0, 90] },
  2: { Nepali: [30, 40, 0, 0, 70] },
  3: { Nepali: [30, 45, 0, 0, 75] },
  4: { Nepali: [6, 44, 0, 0, 50] },
  5: { Optional: [15, 45, 0, 0, 60] },
  6: { Nepali: [30, 75, 0, 0, 105] },
};

export default function MarksLedger() {
  const ledgerRef = useRef<HTMLDivElement>(null);
  const [openFilter, setOpenFilter] = useState(false);
  const [exportHtml, setExportHtml] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [studentName, setStudentName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");

  const visibleSubjects = useMemo(
    () =>
      subjectId
        ? subjects.filter(
            (subject) =>
              subjectOptions.find((option) => option.id === subjectId)?.name ===
              subject,
          )
        : subjects,
    [subjectId],
  );

  const visibleStudents = useMemo(
    () =>
      studentName.trim()
        ? studentNames.filter((name) =>
            name.toLowerCase().includes(studentName.trim().toLowerCase()),
          )
        : studentNames,
    [studentName],
  );

  const clearFilters = () => {
    setAcademicYear("");
    setStudentName("");
    setSubjectId("");
    setExamId("");
    setClassId("");
  };

  const prepareExport = () => {
    setExportHtml(ledgerRef.current?.outerHTML ?? "");
  };

  const handlePrint = () => {
    if (!ledgerRef.current) return;
    document.body.classList.add("printing-marks-ledger");
    setTimeout(() => {
      window.print();
      document.body.classList.remove("printing-marks-ledger");
    }, 250);
  };

  const getMark = (studentIndex: number, subject: string, column: number) => {
    const subjectKey = subject === "Optional Mathematics" ? "Optional" : subject;
    const override = staticMarks[studentIndex]?.[subjectKey]?.[column];
    if (override !== undefined) return override;

    const subjectIndex = subjects.indexOf(subject);
    if (column === 0) return 4 + ((studentIndex + subjectIndex * 2) % 10);
    if (column === 1) return 20 + ((studentIndex * 3 + subjectIndex * 2) % 35);
    if (column === 2) return 2 + ((studentIndex + subjectIndex) % 6);
    if (column === 3) return 20 + ((studentIndex * 5 + subjectIndex * 3) % 35);
    return 45 + ((studentIndex * 7 + subjectIndex * 9) % 56);
  };

  return (
    <div className="marks-ledger-page marks-ledger-print-root min-h-screen bg-slate-50 p-3 md:p-5">
      <section className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="ledger-card-controls flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h2 className="text-lg font-semibold text-slate-800">All Marks Ledger</h2>
          <div className="flex flex-wrap items-center gap-2">
            <ButtonElement
              type="button"
              text="Filter"
              icon={<Filter size={14} />}
              onClick={() => setOpenFilter((previous) => !previous)}
              className="!bg-emerald-600 hover:!bg-emerald-700"
            />
            <ExportButtonForm
              onOpen={prepareExport}
              onPrint={handlePrint}
              data={
                exportHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: exportHtml }} />
                ) : undefined
              }
              excelData={
                exportHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: exportHtml }} />
                ) : undefined
              }
            />
          </div>
        </div>

        {openFilter && (
          <div className="ledger-card-controls border-t border-slate-200 bg-slate-50 px-4 py-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="text-xs font-semibold text-slate-600">
                Academic Year
                <select value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                  <option value="">All Academic Years</option>
                  {academicYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Student Name
                <input value={studentName} onChange={(event) => setStudentName(event.target.value)} placeholder="Search student" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Subject
                <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                  <option value="">All Subjects</option>
                  {subjectOptions.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Exam
                <select value={examId} onChange={(event) => setExamId(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                  <option value="">All Exams</option>
                  {examOptions.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Class
                <select value={classId} onChange={(event) => setClassId(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500">
                  <option value="">All Classes</option>
                  {classOptions.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-3 flex justify-end">
              <ButtonElement
                type="button"
                text="Clear"
                onClick={clearFilters}
                className="!bg-slate-500 hover:!bg-slate-600"
              />
            </div>
          </div>
        )}
      </section>

      <div ref={ledgerRef} className="ledger-document mx-auto bg-white p-5 text-slate-950">
        <header className="ledger-header relative mb-2 border-b-2 border-sky-700 pb-2">
          <div className="grid grid-cols-[120px_1fr_120px] items-center py-2">
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/logo.png" alt="School crest" className="h-[72px] w-[72px] object-contain" />
            </div>
            <div className="text-center">
              <p className="text-[15px] font-semibold text-violet-700">श्री लक्ष्मी माध्यमिक विद्यालय</p>
              <h1 className="text-[19px] font-black tracking-wide">SHREE LAXMI SECONDARY SCHOOL</h1>
              <p className="text-[12px] text-sky-700">झेराबारी, मोरङ, कोशी प्रदेश • Estd. 2050 BS</p>
            </div>
            <div className="text-right text-[10px] leading-tight">
              <p>BS. Date:</p>
              <p>2083-09-12</p>
            </div>
          </div>
          <div className="mt-3 flex justify-center">
            <p className="rounded-md border border-sky-500 px-5 py-2 text-[11px] font-bold text-sky-800">
              TERM EXAMINATION LEDGER — Class 10 (First Terminal Examination 2083)
            </p>
          </div>
        </header>

        <div className="ledger-table-wrap overflow-x-auto">
          <table className="ledger-table w-full table-fixed border-collapse text-[11px]">
            <thead>
              <tr>
                <th rowSpan={2} className="fixed-roll table-header-name w-7">Roll</th>
                <th rowSpan={2} className="fixed-name table-header-name w-32">Student Name</th>
                {visibleSubjects.map((subject) => (
                  <th key={subject} colSpan={5} className="subject-name">
                    {subject}
                    {" "}(100)
                  </th>
                ))}
              </tr>
              <tr>
                {visibleSubjects.flatMap((subject) => [
                  "Prac / Proj",
                  "Term",
                  "IN",
                  "Ext",
                  "Tot",
                ].map((heading, index) => (
                  <th key={`${subject}-${heading}-${index}`} className="sub-heading">
                    {heading}
                  </th>
                )))}
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((name) => {
                const studentIndex = studentNames.indexOf(name);
                return (
                  <tr key={name} className={studentIndex % 2 === 1 ? "even-row" : ""}>
                    <td className="fixed-roll">{studentIndex + 1}</td>
                    <td className="fixed-name text-left">{name}</td>
                    {visibleSubjects.flatMap((subject) => (
                      [0, 1, 2, 3, 4].map((column) => (
                        <td key={`${subject}-${column}`} className="mark-cell">
                          {getMark(studentIndex, subject, column)}
                        </td>
                      ))
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx global>{`
        .ledger-document {
          width: 100%;
          min-width: 1080px;
          padding: 14px 16px !important;
          box-shadow: 0 2px 12px rgba(15, 23, 42, 0.08);
        }
        .ledger-header {
          margin-bottom: 8px;
          padding: 4px 0 14px;
        }
        .ledger-table {
          border-top: 1.5px solid #60a5fa;
        }
        .ledger-table th,
        .ledger-table td {
          border-right: 1px solid #cbd5e1;
          border-bottom: 1px solid #cbd5e1;
          height: 23px;
          text-align: center;
          vertical-align: middle;
          padding: 4px 3px;
          background: white;
        }
        .ledger-table th {
          border-top: 1px solid #94a3b8;
          background: #f8fbff;
          font-weight: 700;
          line-height: 1.15;
        }
        .ledger-table .subject-name {
          color: #475569;
          font-size: 11px;
          font-weight: 800;
          height: 34px;
          padding: 7px 3px;
          overflow-wrap: anywhere;
        }
        .ledger-table .sub-heading {
          font-size: 10px;
          font-weight: 800;
          color: #334155;
          height: 32px;
          padding: 6px 2px;
          white-space: normal;
          overflow-wrap: anywhere;
          word-break: normal;
        }
        .ledger-table .fixed-roll {
          width: 26px;
          font-weight: 700;
        }
        .ledger-table .fixed-name {
          width: 112px;
          font-weight: 700;
          white-space: nowrap;
          padding: 3px 7px;
        }
        .ledger-table .table-header-name {
          height: 66px;
          padding: 7px 4px;
          font-size: 11px;
          font-weight: 800;
          white-space: normal;
          overflow-wrap: anywhere;
        }
        .ledger-table .mark-cell {
          padding: 3px 4px;
        }
        .ledger-table .even-row td {
          background: #eef9ff;
        }
        .ledger-table .even-row .fixed-name {
          background: #eef9ff;
        }
        .ledger-table-wrap {
          border-left: 1px solid #60a5fa;
          border-bottom: 1px solid #60a5fa;
        }
        @media print {
          @page {
            size: A3 landscape;
            margin: 5mm;
          }
          body.printing-marks-ledger * {
            visibility: hidden !important;
          }
          body.printing-marks-ledger .marks-ledger-print-root,
          body.printing-marks-ledger .marks-ledger-print-root * {
            visibility: visible !important;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .marks-ledger-page {
            position: absolute;
            inset: 0 auto auto 0;
            width: 100%;
            background: white !important;
            padding: 0 !important;
          }
          .marks-ledger-page > section {
            display: none !important;
          }
          .ledger-actions {
            display: none !important;
          }
          .ledger-card-controls {
            display: none !important;
          }
          .ledger-document {
            width: 100% !important;
            min-width: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          .ledger-table-wrap {
            overflow: visible !important;
          }
        }
      `}</style>
    </div>
  );
}