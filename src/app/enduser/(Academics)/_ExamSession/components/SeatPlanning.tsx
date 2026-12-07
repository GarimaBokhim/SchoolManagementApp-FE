"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";

import { IHallResponses, IStudentSeatResponses } from "../types/IExamSession";
import { useGetAllClass } from "../../Class/hooks";
import { useGetSchoolById } from "@/app/admin/Setup/School/hooks";
import { useGenerateSeatPlanning, useGetClassByExamSessionId } from "../hooks";

interface Props {
  examSessionId: string;
  onClose: () => void;
  schoolId: string;
}

const resolveSchoolLogoUrl = (imageUrl?: string): string | null => {
  const value = imageUrl?.trim();
  if (!value || value === "-" || value.toLowerCase() === "string") return null;
  if (/^https?:\/\//i.test(value)) return value;

  const path = value.replace(/^\/+/, "");
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configuredUrl) return `/${path}`;

  try {
    const baseUrl = new URL(configuredUrl);
    baseUrl.pathname = "";
    baseUrl.search = "";
    baseUrl.hash = "";
    return `${baseUrl.toString().replace(/\/$/, "")}/${path}`;
  } catch {
    return `${configuredUrl.replace(/\/+$/, "")}/${path}`;
  }
};

const SeatPlanning: React.FC<Props> = ({ examSessionId, onClose, schoolId }) => {
  const { data: allClass } = useGetAllClass();
  const { data: SchoolData } = useGetSchoolById(schoolId);
  const { data: assignedData } = useGetClassByExamSessionId(examSessionId);
  const generateSeatPlanning = useGenerateSeatPlanning();

  const [hallSeatResponses, setHallSeatResponses] = useState<IHallResponses[]>([]);
  const [rows, setRows] = useState<number>(5);
  const [columns, setColumns] = useState<number>(3);
  const [schoolLogoFailed, setSchoolLogoFailed] = useState(false);
  const generationStarted = useRef(false);
  const assignedClassIds = assignedData?.Items?.[0]?.classIds;
  const generateSeatPlan = generateSeatPlanning.mutateAsync;

  const generateAlternatingSeats = (
    students: IStudentSeatResponses[] | null | undefined,
    rows: number,
    columns: number
  ): {
    grid: (IStudentSeatResponses | null)[][];
    unseatedStudents: IStudentSeatResponses[];
  } => {
    const safeRows = Math.max(1, Math.floor(rows));
    const safeColumns = Math.max(1, Math.floor(columns));
    const grid: (IStudentSeatResponses | null)[][] = Array.from(
      { length: safeRows },
      () => Array(safeColumns).fill(null)
    );
    const queue = Array.isArray(students) ? [...students] : [];

    for (let r = 0; r < safeRows; r++) {
      for (let c = 0; c < safeColumns; c++) {
        if (queue.length === 0) break;

        // Pick first student whose class differs from previous column
        let studentIndex = queue.findIndex(
          (s) => c === 0 || grid[r][c - 1]?.classId !== s.classId
        );
        if (studentIndex === -1) studentIndex = 0;

        grid[r][c] = queue[studentIndex];
        queue.splice(studentIndex, 1);
      }
    }

    return { grid, unseatedStudents: queue };
  };

  // Generate seat planning on load
  useEffect(() => {
    if (!assignedClassIds?.length || generationStarted.current) return;

    generationStarted.current = true;
    const run = async () => {
      try {
        const result = await toast.promise(
          generateSeatPlan({
            examSessionId,
            classIds: assignedClassIds,
          }),
          {
            loading: "Generating Seat Planning...",
            success: "Seat Planning Generated",
            error: (error) =>
              error instanceof Error
                ? `Failed to generate seat plan: ${error.message}`
                : "Failed to generate seat plan.",
          }
        );

        setHallSeatResponses(result.hallSeatResponses);
      } catch (err) {
        console.error("Failed to generate seat planning:", err);
      }
    };

    run();
  }, [assignedClassIds, examSessionId, generateSeatPlan]);

  const handlePrint = () => {
    const content = document.getElementById("seatplan-content");
    if (!content) return;

    const clonedContent = content.cloneNode(true) as HTMLElement;
    const printWindow = window.open("", "", "width=1200,height=800");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Seat Plan</title>
          <script src="https://cdn.tailwindcss.com"><\/script>
          <style>
            body { margin: 0; padding: 1rem; }
            .grid { display: grid !important; }
            .gap-3 { gap: 0.75rem !important; }
            @media print {
              @page { size: A4 portrait; margin: 12mm; }
              body { margin: 0; padding: 0; }
              #seatplan-content {
                max-width: none !important;
                margin: 0 !important;
                border: 0 !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                padding: 0 !important;
                padding-top: 145px !important;
              }
              .seatplan-letterhead {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 20;
                background: white;
                padding-bottom: 8px;
              }
              .seatplan-hall {
                break-inside: auto;
                page-break-inside: auto;
                overflow: visible !important;
              }
              .seatplan-hall-heading { break-after: avoid; page-break-after: avoid; }
              .seatplan-student-card { break-inside: avoid; page-break-inside: avoid; }
              .seatplan-overflow-row { break-inside: avoid; page-break-inside: avoid; }
              .seatplan-class-totals { break-inside: avoid; page-break-inside: avoid; }
              .seat-layout-controls { display: none !important; }
              .seatplan-letterhead { grid-template-columns: 90px minmax(0, 1fr) !important; }
              .seatplan-school-info { grid-column: 2; }
            }
          </style>
        </head>
        <body>
          ${clonedContent.outerHTML}
        </body>
      </html>
    `);

    printWindow.onload = () => {
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    };
    printWindow.document.close();
  };

  const allStudents = hallSeatResponses.flatMap((hall) =>
    Array.isArray(hall.studentSeatResponses) ? hall.studentSeatResponses : []
  );
  const studentCountsByClass = new Map<string, number>();
  assignedClassIds?.forEach((classId) => studentCountsByClass.set(classId, 0));
  allStudents.forEach((student) => {
    if (!student.classId) return;
    studentCountsByClass.set(
      student.classId,
      (studentCountsByClass.get(student.classId) ?? 0) + 1
    );
  });
  const classStudentTotals = Array.from(
    studentCountsByClass,
    ([classId, studentCount]) => ({
      classId,
      className:
        allClass?.Items?.find((classItem) => classItem.id === classId)?.name ??
        classId,
      studentCount,
    })
  );
  const schoolLogoUrl = resolveSchoolLogoUrl(SchoolData?.imageUrl);
  const hallSeatPlans = hallSeatResponses.map((hall) => {
    const students = Array.isArray(hall.studentSeatResponses)
      ? hall.studentSeatResponses
      : [];
    return {
      hall,
      students,
      layout: generateAlternatingSeats(students, rows, columns),
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative h-[96vh] w-full max-w-7xl overflow-y-auto rounded-2xl bg-slate-50 p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Generated Seat Plan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seat plan"
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
          >
            <X size={24} />
          </button>
        </div>

        {hallSeatResponses.length > 0 && (
          <div
            id="seatplan-content"
            className="mx-auto max-w-5xl space-y-6 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm sm:p-8"
          >
            <header className="seatplan-letterhead grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 border-b-2 border-slate-800 pb-5 sm:grid-cols-[96px_minmax(0,1fr)_190px]">
              <div className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white sm:h-24 sm:w-24">
                {schoolLogoUrl && !schoolLogoFailed ? (
                  <Image
                    src={schoolLogoUrl}
                    alt={`${SchoolData?.name ?? "School"} logo`}
                    width={96}
                    height={96}
                    unoptimized
                    className="h-full w-full object-contain p-1"
                    onError={() => setSchoolLogoFailed(true)}
                  />
                ) : (
                  <span className="px-1 text-center text-xs font-semibold text-slate-400">
                    {SchoolData?.shortName || "School"}
                  </span>
                )}
              </div>
              <div className="seatplan-school-info min-w-0 text-center">
                <h1 className="text-xl font-bold tracking-wide text-slate-900 sm:text-3xl">
                  {SchoolData?.name ?? "School Name"}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {SchoolData?.address ?? "Address not available"}
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-slate-700 sm:text-sm">
                  <span>
                    <strong>Phone:</strong> {SchoolData?.contactNumber ?? "-"}
                  </span>
                  <span>
                    <strong>Email:</strong> {SchoolData?.email ?? "-"}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold tracking-widest">
                  SEAT PLAN
                </h2>
              </div>
              <div className="seat-layout-controls col-span-2 flex items-end justify-center gap-3 rounded-lg bg-slate-50 p-3 sm:col-span-1 sm:justify-self-end">
                <div>
                  <label
                    htmlFor="seat-plan-rows"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Rows
                  </label>
                  <input
                    id="seat-plan-rows"
                    type="number"
                    min={1}
                    step={1}
                    value={rows}
                    onChange={(e) =>
                      setRows(Math.max(1, Math.floor(Number(e.target.value) || 1)))
                    }
                    className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <span className="pb-2 text-slate-400">×</span>
                <div>
                  <label
                    htmlFor="seat-plan-columns"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Columns
                  </label>
                  <input
                    id="seat-plan-columns"
                    type="number"
                    min={1}
                    step={1}
                    value={columns}
                    onChange={(e) =>
                      setColumns(Math.max(1, Math.floor(Number(e.target.value) || 1)))
                    }
                    className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </header>

            <section className="seatplan-class-totals flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <strong className="mr-1 text-sm text-slate-800">
                Class totals
              </strong>
              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800">
                Total: {allStudents.length}
              </span>
              {classStudentTotals.map((item) => (
                <span
                  key={item.classId}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                >
                  {item.className}:{" "}
                  <strong className="text-slate-900">{item.studentCount}</strong>
                </span>
              ))}
            </section>

            {hallSeatPlans.map(({ hall, students, layout }) => {
              return (
                <section
                  key={hall.hallId}
                  className="seatplan-hall overflow-hidden rounded-xl border border-slate-200"
                >
                  <header className="seatplan-hall-heading flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Examination Hall
                      </p>
                      <h3 className="font-semibold text-slate-900">
                        {hall.hallName}
                      </h3>
                    </div>
                    <div className="text-right text-sm text-slate-600">
                      <p>Capacity: {hall.capaCity}</p>
                      <p>Students: {students.length}</p>
                    </div>
                  </header>
                  <div className="p-4 sm:p-5">
                    <div
                      className="grid gap-3"
                      style={{
                        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                      }}
                    >
                      {students.length > 0 ? (
                        layout.grid
                        .flat()
                        .map(
                          (student, index) =>
                            student && (
                              <div
                                key={student.studentId || index}
                                className="seatplan-student-card min-h-24 rounded-lg border border-blue-200 bg-white p-3 shadow-sm"
                              >
                                <div className="font-semibold text-slate-900">
                                  {student.studentName}
                                </div>
                                <div className="mt-1 text-sm text-slate-600">
                                  Symbol:{" "}
                                  <span className="font-medium text-slate-800">
                                    {student.symbolNumber}
                                  </span>
                                </div>
                                <div className="text-sm text-slate-600">
                                  Class:{" "}
                                  {allClass?.Items?.find(
                                    (classItem) =>
                                      classItem.id === student.classId
                                  )?.name ?? student.classId}
                                </div>
                              </div>
                            )
                        )
                      ) : (
                        <p className="col-span-full rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
                          No student seating data was returned for this hall.
                        </p>
                      )}
                    </div>

                    {layout.unseatedStudents.length > 0 && (
                      <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                        <h4 className="font-semibold">
                          Seating capacity exceeded
                        </h4>
                        <p className="mt-1 text-sm">
                          {layout.unseatedStudents.length} student(s) could not
                          be placed because this layout has {rows * columns}{" "}
                          seats. Their details are listed below.
                        </p>
                        <div className="mt-3 overflow-x-auto rounded-lg border border-amber-200 bg-white">
                          <table className="w-full min-w-[32rem] text-left text-sm">
                            <thead className="bg-amber-100 text-xs uppercase tracking-wide text-amber-900">
                              <tr>
                                <th className="px-3 py-2 font-semibold">
                                  Student name
                                </th>
                                <th className="px-3 py-2 font-semibold">
                                  Symbol
                                </th>
                                <th className="px-3 py-2 font-semibold">
                                  Class
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {layout.unseatedStudents.map((student) => (
                                <tr
                                  key={student.studentId}
                                  className="seatplan-overflow-row border-t border-amber-100"
                                >
                                  <td className="px-3 py-2 font-medium">
                                    {student.studentName}
                                  </td>
                                  <td className="px-3 py-2">
                                    {student.symbolNumber}
                                  </td>
                                  <td className="px-3 py-2">
                                    {allClass?.Items?.find(
                                      (classItem) =>
                                        classItem.id === student.classId
                                    )?.name ?? student.classId}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={handlePrint}
            disabled={hallSeatResponses.length === 0}
            className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Print seat plan
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatPlanning;
