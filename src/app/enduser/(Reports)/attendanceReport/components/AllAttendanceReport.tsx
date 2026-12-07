"use client";
import { useMemo, useState, useEffect, useCallback } from "react";
import React from "react";
import { Toaster } from "react-hot-toast";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Printer,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useGetAttendanceReport, useGetAllStudents } from "../hooks";
import { NEPALI_MONTHS, STATUS_CONFIG, IStudent } from "../types/Iattendance";
import { AppCombobox } from "@/components/Input/ComboBox";
import { useForm } from "react-hook-form";
import { useGetAllClasses } from "@/app/enduser/(StudentManagement)/_Activities/hooks";
import { Toast } from "@/components/Toast/toast";
import { adToBs } from "@sbmdkl/nepali-date-converter";
import { fetchMonthlyAttendanceReport } from "@/app/enduser/(StudentManagement)/_StudentAttendance/hooks";
import { IAttendanceReport as IMonthlyAttendanceReport } from "@/app/enduser/(StudentManagement)/_StudentAttendance/types/IStudentAttendance";
import { IClass } from "@/app/enduser/(StudentManagement)/_Activities/types/IActivities";
import { fetchStudentsByClass } from "@/app/enduser/(StudentManagement)/Student/hooks";
import { useGetSchoolById } from "@/app/admin/Setup/School/hooks";
import { ISchool } from "@/app/admin/Setup/School/types/ISchool";
import * as XLSX from "xlsx";

type AttendanceRosterStudent = {
  id?: string;
  firstName?: string;
  middleName?: string | null;
  lastName?: string;
  admissionNumber?: string;
  registrationNumber?: string;
  name?: string;
};

const getStoredSchoolId = () => {
  if (typeof window === "undefined") return "";
  const storedUser = window.localStorage.getItem("userDetails");
  if (!storedUser) return "";
  try {
    const user = JSON.parse(storedUser) as { schoolId?: string };
    return user.schoolId ?? "";
  } catch (error) {
    console.error("Failed to read school details for attendance printing:", error);
    return "";
  }
};

const getCurrentBsYear = () => {
  const today = new Date();
  const adDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const year = adToBs(adDate).split("-")[0];
  if (!year) {
    throw new Error("Could not determine the current Bikram Sambat year");
  }
  return year;
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const resolveSchoolLogoUrl = (imageUrl?: string | null): string | null => {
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

const getStatusClass = (status: string) => {
  switch (status) {
    case "P":
      return "present";
    case "A":
      return "absent";
    case "L":
    case "T":
      return "tardy";
    case "E":
      return "excused";
    case "U":
    case "H":
      return "other";
    default:
      return "empty";
  }
};

const getAttendanceStatusForDay = (
  student: IMonthlyAttendanceReport["Students"][number],
  day: number
) => {
  const dayString = String(day).padStart(2, "0");
  const key = Object.keys(student.Attendance ?? {}).find((date) =>
    date.endsWith(`-${dayString}`)
  );
  return key ? student.Attendance[key]?.Status ?? "-" : "-";
};

const buildMonthlyAttendanceSheet = (
  report: IMonthlyAttendanceReport,
  className: string,
  monthName: string,
  year: string,
  school: ISchool,
  getStudentName: (studentId: string) => string
) => {
  const days = Array.from({ length: 31 }, (_, index) => index + 1);
  const logoUrl = resolveSchoolLogoUrl(school.imageUrl);
  const schoolInitials =
    school.shortName ||
    school.name
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .slice(0, 2)
      .join("");
  const rows = report.Students?.length
    ? report.Students.map((student, index) => {
        const cells = days
          .map((day) => {
          const status = getAttendanceStatusForDay(student, day);
            return `<td class="status ${getStatusClass(status)}">${escapeHtml(status)}</td>`;
          })
          .join("");
        return `<tr>
          <td class="serial">${index + 1}</td>
          <td class="student-name">${escapeHtml(getStudentName(student.StudentId))}</td>
          ${cells}
        </tr>`;
      }).join("")
    : `<tr><td class="no-data" colspan="33">No attendance report for this month</td></tr>`;

  return `<section class="class-sheet">
    <header class="school-letterhead">
      <div class="school-logo">
        ${
          logoUrl
            ? `<img src="${escapeHtml(logoUrl)}" alt="School logo">`
            : `<span>${escapeHtml(schoolInitials || "S")}</span>`
        }
      </div>
      <div class="school-contact">
        <h1>${escapeHtml(school.name || "School Name")}</h1>
        <p>Phone: ${escapeHtml(school.contactNumber || "-")} &nbsp; | &nbsp; Email: ${escapeHtml(school.email || "-")}</p>
        ${school.address ? `<p>${escapeHtml(school.address)}</p>` : ""}
      </div>
      <div class="letterhead-spacer" aria-hidden="true"></div>
    </header>
    <div class="report-heading">
      <h2>Monthly Attendance Sheet</h2>
      <p><strong>Class:</strong> ${escapeHtml(className)} &nbsp; | &nbsp; <strong>Month:</strong> ${escapeHtml(monthName)} &nbsp; | &nbsp; <strong>Year (BS):</strong> ${escapeHtml(year)}</p>
    </div>
    <table>
      <thead><tr><th class="serial">S.N.</th><th class="student-name">Student Name</th>${days
        .map((day) => `<th>${day}</th>`)
        .join("")}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <footer class="legend">
      <span class="present">P = Present</span>
      <span class="absent">A = Absent</span>
      <span class="tardy">T/L = Tardy / Late</span>
      <span class="other">U/H = Unexcused / Holiday</span>
      <span class="excused">E = Excused</span>
    </footer>
  </section>`;
};

const buildPrintDocument = (sheets: string[], title: string) => `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 landscape; margin: 8mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; }
    .class-sheet { break-after: page; page-break-after: always; }
    .class-sheet:last-child { break-after: auto; page-break-after: auto; }
    .school-letterhead { display: grid; grid-template-columns: 70px 1fr 70px; align-items: center; border-bottom: 2px solid #1d4ed8; padding: 0 0 8px; margin: 0 0 8px; }
    .school-logo { width: 58px; height: 58px; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid #d1d5db; border-radius: 50%; color: #1d4ed8; background: #eff6ff; font-size: 18px; font-weight: 700; }
    .school-logo img { width: 100%; height: 100%; object-fit: contain; }
    .school-contact { text-align: center; }
    .school-contact h1 { font-size: 18px; margin: 0 0 3px; }
    .school-contact p { font-size: 10px; margin: 2px 0 0; }
    .report-heading { text-align: center; margin: 0 0 9px; }
    .report-heading h2 { font-size: 14px; margin: 0 0 3px; }
    .report-heading p { font-size: 10px; margin: 0; }
    table { border-collapse: collapse; width: 100%; table-layout: fixed; font-size: 8px; }
    th, td { border: 1px solid #9ca3af; padding: 3px 1px; text-align: center; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th { background: #e5e7eb; font-weight: 700; }
    .serial { width: 28px; }
    .student-name { width: 150px; text-align: left; padding-left: 5px; }
    td.student-name { font-weight: 600; }
    .status { font-weight: 700; }
    .present { color: #047857; background: #d1fae5; }
    .absent { color: #b91c1c; background: #fee2e2; }
    .tardy { color: #a16207; background: #fef3c7; }
    .excused { color: #1d4ed8; background: #dbeafe; }
    .other { color: #374151; background: #e5e7eb; }
    .empty { color: #9ca3af; background: #f9fafb; }
    .no-data { padding: 18px; color: #6b7280; }
    .legend { display: flex; justify-content: center; gap: 12px; margin-top: 9px; font-size: 9px; }
    .legend span { border: 1px solid #d1d5db; border-radius: 12px; padding: 4px 8px; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>${sheets.join("")}
<script>window.addEventListener("load", function () { setTimeout(function () { window.focus(); window.print(); }, 300); });</script>
</body>
</html>`;

const AllAttendanceForm = () => {
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [monthStartIndex, setMonthStartIndex] = useState<number>(0);
  const [isReportActionDialogOpen, setIsReportActionDialogOpen] = useState(false);
  const [reportAction, setReportAction] = useState<"print" | "export">("print");
  const [pdfClassId, setPdfClassId] = useState("");
  const [isProcessingReport, setIsProcessingReport] = useState(false);
  const [currentBsYear] = useState(getCurrentBsYear);
  const [schoolId] = useState(getStoredSchoolId);

  const form = useForm({ defaultValues: { classId: "" } });

  const { data: allClasses, isLoading: isLoadingClasses } = useGetAllClasses();
  const { data: schoolData, isLoading: isLoadingSchoolData } =
    useGetSchoolById(schoolId || null);

  // Set default class when classes load
  useEffect(() => {
    if (allClasses && allClasses.length > 0 && !selectedClassId) {
      const defaultClassId = allClasses[0]?.id;
      if (defaultClassId) {
        setSelectedClassId(defaultClassId);
        form.setValue("classId", defaultClassId);
      }
    }
  }, [allClasses, selectedClassId, form]);

  const activeClassId = useMemo(() => {
    return selectedClassId || allClasses?.[0]?.id || "";
  }, [selectedClassId, allClasses]);

  const { 
    data: attendanceData, 
    isLoading: isLoadingAttendance, 
    error: attendanceError,
    refetch: refetchAttendance
  } = useGetAttendanceReport(selectedMonth, activeClassId);

  const { data: studentData, isLoading: isLoadingStudents } =
    useGetAllStudents();

  // Refetch when month or class changes
  useEffect(() => {
    if (activeClassId) {
      refetchAttendance();
    }
  }, [selectedMonth, activeClassId, refetchAttendance]);

  const studentMap = useMemo(() => {
    const map: Record<string, IStudent> = {};
    studentData?.Items?.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [studentData]);

  const getFullName = useCallback(
    (studentId: string) => {
      const s = studentMap[studentId];
      if (!s) return studentId;
      return [s.firstName, s.middleName, s.lastName].filter(Boolean).join(" ");
    },
    [studentMap]
  );

  const days = useMemo(() => {
    if (!attendanceData?.Students?.length) return [];
    const keys = Array.from(
      new Set(
        attendanceData.Students.flatMap((student) =>
          Object.keys(student.Attendance ?? {})
        )
      )
    );
    return keys
      .map((k) => ({ key: k, day: parseInt(k.split("-")[2], 10) }))
      .filter(({ day }) => Number.isFinite(day))
      .sort((a, b) => a.day - b.day);
  }, [attendanceData]);

  const getSummary = (attendance: Record<string, { Status: string }>) => {
    let present = 0, absent = 0, late = 0, noData = 0;
    Object.values(attendance).forEach(({ Status }) => {
      if (Status === "P") present++;
      else if (Status === "A") absent++;
      else if (Status === "L" || Status === "T") late++;
      else noData++;
    });
    return { present, absent, late, noData };
  };

  const students = useMemo(
    () => attendanceData?.Students ?? [],
    [attendanceData?.Students]
  );

  const schoolRunningDays = useMemo(
    () =>
      days.filter(({ key }) =>
        students.some((student) => {
          const status = student.Attendance[key]?.Status;
          return Boolean(status && status !== "H" && status !== "-");
        })
      ).length,
    [days, students]
  );

  const monthlySummary = useMemo(() => {
    return students.reduce(
      (summary, student) => {
        Object.values(student.Attendance ?? {}).forEach(({ Status }) => {
          if (Status === "P") summary.present++;
          else if (Status === "A") summary.absent++;
          else if (Status === "L" || Status === "T") summary.late++;
        });
        return summary;
      },
      { present: 0, late: 0, absent: 0 }
    );
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) return students;
    return students.filter((s) =>
      getFullName(s.StudentId).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm, getFullName]);

  const isLoading = isLoadingAttendance || isLoadingStudents || isLoadingClasses;

  const selectedClass =
    allClasses?.find((c) => c.id === activeClassId) ?? allClasses?.[0] ?? null;

  const visibleMonths = useMemo(() => {
    const monthsArray = Object.entries(NEPALI_MONTHS);
    return monthsArray.slice(monthStartIndex, monthStartIndex + 6);
  }, [monthStartIndex]);

  const canGoPrev = monthStartIndex > 0;
  const canGoNext = monthStartIndex + 6 < Object.keys(NEPALI_MONTHS).length;

  const handlePrevMonths = () => {
    setMonthStartIndex((prev) => Math.max(0, prev - 6));
  };

  const handleNextMonths = () => {
    setMonthStartIndex((prev) =>
      Math.min(Object.keys(NEPALI_MONTHS).length - 6, prev + 6)
    );
  };

  const getMonthlyReportParams = (classId: string) => {
    const query = new URLSearchParams({
      classId,
      yearName: currentBsYear,
      nameOfMonths: NEPALI_MONTHS[selectedMonth],
    });
    return `?${query.toString()}`;
  };

  const openReportActionDialog = (action: "print" | "export") => {
    if (isLoadingSchoolData) {
      Toast.error("School details are still loading; please try again");
      return;
    }
    if (!schoolData) {
      Toast.error("School profile is unavailable");
      return;
    }
    setReportAction(action);
    setPdfClassId(activeClassId);
    setIsReportActionDialogOpen(true);
  };

  const startPrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      Toast.error("Please allow pop-ups to print the attendance PDF");
      return null;
    }
    return printWindow;
  };

  const printReports = (
    printWindow: Window,
    reports: Array<{ className: string; report: IMonthlyAttendanceReport }>,
    school: ISchool
  ) => {
    const getPrintStudentName = (studentId: string) => {
      const student = studentMap[studentId];
      if (!student) return "—";
      return (
        [student.firstName, student.middleName, student.lastName]
          .filter(Boolean)
          .join(" ") || "—"
      );
    };
    const sheets = reports.map(({ className, report }) =>
      buildMonthlyAttendanceSheet(
        report,
        className,
        NEPALI_MONTHS[selectedMonth],
        currentBsYear,
        school,
        getPrintStudentName
      )
    );
    printWindow.document.open();
    printWindow.document.write(
      buildPrintDocument(
        sheets,
        `Attendance_${NEPALI_MONTHS[selectedMonth]}_${currentBsYear}`
      )
    );
    printWindow.document.close();
  };

  const exportReports = (
    reports: Array<{
      className: string;
      report: IMonthlyAttendanceReport;
      roster: AttendanceRosterStudent[];
    }>,
    school: ISchool
  ) => {
    const workbook = XLSX.utils.book_new();
    const daysInMonth = Array.from({ length: 31 }, (_, index) => index + 1);

    reports.forEach(({ className, report, roster }, index) => {
      const attendanceTotals = { present: 0, late: 0, absent: 0 };
      const runningDates = new Set<string>();

      const attendanceStudents = report.Students ?? [];
      attendanceStudents.forEach((student) => {
        Object.entries(student.Attendance ?? {}).forEach(([date, { Status }]) => {
          if (Status === "P") {
            attendanceTotals.present++;
            runningDates.add(date);
          } else if (Status === "A") {
            attendanceTotals.absent++;
            runningDates.add(date);
          } else if (Status === "L" || Status === "T") {
            attendanceTotals.late++;
            runningDates.add(date);
          } else if (Status === "E" || Status === "U") {
            runningDates.add(date);
          }
        });
      });

      const rows: Array<Array<string | number>> = [
        [school.name || "School Name"],
        [`Phone: ${school.contactNumber || "-"}`, `Email: ${school.email || "-"}`],
        [
          `Class: ${className}`,
          `Month: ${NEPALI_MONTHS[selectedMonth]}`,
          `Year (BS): ${currentBsYear}`,
        ],
        ["Present Student-Days", attendanceTotals.present],
        ["Late Student-Days", attendanceTotals.late],
        ["Absent Student-Days", attendanceTotals.absent],
        ["School Running Days", runningDates.size],
        [],
        [
          "S.N.",
          "Student ID",
          "Admission No.",
          "Student Name",
          "Present Days",
          "Late Days",
          "Absent Days",
          ...daysInMonth.map((day) => `Day ${day}`),
        ],
      ];

      const attendanceByStudent = new Map(
        attendanceStudents.map((student) => [student.StudentId, student])
      );
      const rosterStudentIds = new Set<string>();
      let serialNumber = 1;

      roster.forEach((student) => {
        const studentId = student.id?.trim();
        if (!studentId) return;
        rosterStudentIds.add(studentId);
        const attendance = attendanceByStudent.get(studentId);
        const summary = getSummary(attendance?.Attendance ?? {});
        rows.push([
          serialNumber++,
          studentId,
          student.admissionNumber || student.registrationNumber || "-",
          [student.firstName, student.middleName, student.lastName]
            .filter(Boolean)
            .join(" ") ||
            student.name ||
            "-",
          summary.present,
          summary.late,
          summary.absent,
          ...daysInMonth.map((day) =>
            attendance ? getAttendanceStatusForDay(attendance, day) : "-"
          ),
        ]);
      });

      attendanceStudents.forEach((student) => {
        if (rosterStudentIds.has(student.StudentId)) return;
        const summary = getSummary(student.Attendance);
        rows.push([
          serialNumber++,
          student.StudentId,
          "-",
          getFullName(student.StudentId),
          summary.present,
          summary.late,
          summary.absent,
          ...daysInMonth.map((day) =>
            getAttendanceStatusForDay(student, day)
          ),
        ]);
      });
      if (serialNumber === 1) {
        rows.push([
          "-",
          "-",
          "-",
          "No student records found for this class",
          0,
          0,
          0,
          ...daysInMonth.map(() => "-"),
        ]);
      }

      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      worksheet["!cols"] = [
        { wch: 7 },
        { wch: 38 },
        { wch: 18 },
        { wch: 28 },
        { wch: 13 },
        { wch: 11 },
        { wch: 12 },
        ...daysInMonth.map(() => ({ wch: 8 })),
      ];
      XLSX.utils.book_append_sheet(workbook, worksheet, `Class${index + 1}`);
    });

    XLSX.writeFile(
      workbook,
      `Attendance_${NEPALI_MONTHS[selectedMonth]}_${currentBsYear}.xlsx`
    );
  };

  const handleExportSelectedClass = async () => {
    if (!schoolData) {
      Toast.error("School profile is unavailable; attendance export was not created");
      return;
    }
    if (!pdfClassId) {
      Toast.error("Please select a class");
      return;
    }

    setIsProcessingReport(true);
    try {
      const [report, rosterResponse] = await Promise.all([
        fetchMonthlyAttendanceReport(getMonthlyReportParams(pdfClassId)),
        fetchStudentsByClass(pdfClassId, true),
      ]);
      const className =
        allClasses?.find((classItem) => classItem.id === pdfClassId)?.name ??
        "Selected Class";
      exportReports(
        [
          {
            className,
            report,
            roster:
              rosterResponse.Items?.length
                ? rosterResponse.Items
                : studentData?.Items.filter(
                    (student) => student.classId === pdfClassId
                  ) ?? [],
          },
        ],
        schoolData
      );
      setIsReportActionDialogOpen(false);
      Toast.success("Attendance workbook exported successfully");
    } catch (error) {
      Toast.error(
        error instanceof Error
          ? error.message
          : "Failed to export attendance report"
      );
    } finally {
      setIsProcessingReport(false);
    }
  };

  const handleExportAllClasses = async () => {
    if (!schoolData) {
      Toast.error("School profile is unavailable; attendance export was not created");
      return;
    }
    const classes = allClasses?.filter((classItem) => classItem.id) ?? [];
    if (classes.length === 0) {
      Toast.error("No classes are available to export");
      return;
    }

    setIsProcessingReport(true);
    try {
      const reports: Array<{
        className: string;
        report: IMonthlyAttendanceReport;
        roster: AttendanceRosterStudent[];
      }> = [];
      for (const classItem of classes) {
        const [report, rosterResponse] = await Promise.all([
          fetchMonthlyAttendanceReport(getMonthlyReportParams(classItem.id)),
          fetchStudentsByClass(classItem.id, true),
        ]);
        reports.push({
          className: classItem.name,
          report,
          roster:
            rosterResponse.Items?.length
              ? rosterResponse.Items
              : studentData?.Items.filter(
                  (student) => student.classId === classItem.id
                ) ?? [],
        });
      }
      exportReports(reports, schoolData);
      setIsReportActionDialogOpen(false);
      Toast.success("Attendance workbook exported successfully");
    } catch (error) {
      Toast.error(
        error instanceof Error
          ? error.message
          : "Failed to export attendance reports for all classes"
      );
    } finally {
      setIsProcessingReport(false);
    }
  };

  const handlePrintSelectedClass = async () => {
    if (!schoolData) {
      Toast.error("School profile is unavailable; attendance PDF was not created");
      return;
    }
    if (!pdfClassId) {
      Toast.error("Please select a class");
      return;
    }
    const printWindow = startPrint();
    if (!printWindow) return;

    setIsProcessingReport(true);
    try {
      const report = await fetchMonthlyAttendanceReport(
        getMonthlyReportParams(pdfClassId)
      );
      const className =
        allClasses?.find((classItem) => classItem.id === pdfClassId)?.name ??
        "Selected Class";
      printReports(printWindow, [{ className, report }], schoolData);
      setIsReportActionDialogOpen(false);
    } catch (error) {
      printWindow.close();
      Toast.error(
        error instanceof Error ? error.message : "Failed to create attendance PDF"
      );
    } finally {
      setIsProcessingReport(false);
    }
  };

  const handlePrintAllClasses = async () => {
    if (!schoolData) {
      Toast.error("School profile is unavailable; attendance PDF was not created");
      return;
    }
    const classes = allClasses?.filter((classItem) => classItem.id) ?? [];
    if (classes.length === 0) {
      Toast.error("No classes are available to print");
      return;
    }
    const printWindow = startPrint();
    if (!printWindow) return;

    setIsProcessingReport(true);
    try {
      const reports: Array<{
        className: string;
        report: IMonthlyAttendanceReport;
      }> = [];
      for (const classItem of classes) {
        reports.push({
          className: classItem.name,
          report: await fetchMonthlyAttendanceReport(
            getMonthlyReportParams(classItem.id)
          ),
        });
      }
      printReports(printWindow, reports, schoolData);
      setIsReportActionDialogOpen(false);
    } catch (error) {
      printWindow.close();
      Toast.error(
        error instanceof Error
          ? error.message
          : "Failed to create attendance PDFs for all classes"
      );
    } finally {
      setIsProcessingReport(false);
    }
  };

  // Show error if any
  if (attendanceError) {
    console.error("Attendance Error:", attendanceError);
    Toast.error("Failed to load attendance data");
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="p-4 sm:p-6 space-y-4">
        {/* Top bar with controls */}
        <div className="bg-white dark:bg-[#353535] border border-gray-200 rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {/* Left side: Class and Search */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="w-48">
                <AppCombobox
                  value={activeClassId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute z-50"
                  label="Class"
                  name="classId"
                  form={form}
                  clearQueryOnFocus
                  options={allClasses ?? []}
                  selected={selectedClass}
                  onSelect={(cls) => {
                    if (cls && cls.id) {
                      setSelectedClassId(cls.id);
                      form.setValue("classId", cls.id);
                    }
                  }}
                  getLabel={(c) => c?.name ?? ""}
                  getValue={(c) => c?.id ?? ""}
                />
              </div>

              <div className="relative w-48">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                />
              </div>
            </div>

            {/* Right side: Export + Month nav */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => openReportActionDialog("export")}
                disabled={
                  !allClasses?.length ||
                  isProcessingReport ||
                  isLoadingStudents
                }
                className="flex items-center gap-2 px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={15} />
                <span className="text-sm">Export</span>
              </button>
              <button
                onClick={() => openReportActionDialog("print")}
                disabled={
                  !allClasses?.length ||
                  isProcessingReport ||
                  isLoadingStudents
                }
                className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Printer size={15} />
                <span className="text-sm">Print PDF</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevMonths}
                  disabled={!canGoPrev}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 transition"
                >
                  <ChevronLeft size={15} />
                </button>

                <div className="flex gap-1">
                  {visibleMonths.map(([num, name]) => (
                    <button
                      key={num}
                      onClick={() => setSelectedMonth(Number(num))}
                      className={`px-2.5 py-1 text-xs rounded-full font-medium transition whitespace-nowrap ${
                        selectedMonth === Number(num)
                          ? "bg-blue-600 text-white shadow"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-[#444] dark:text-gray-300"
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleNextMonths}
                  disabled={!canGoNext}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-40 transition"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Loading and Error States */}
        {isLoading ? (
          <div className="text-center text-gray-500 py-16">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p>Loading attendance data...</p>
            </div>
          </div>
        ) : !activeClassId ? (
          <div className="text-center text-gray-500 italic py-16">
            <p>Please select a class to view attendance.</p>
          </div>
        ) : attendanceError ? (
          <div className="text-center text-red-500 py-16">
            <p>Failed to load attendance data. Please try again.</p>
            <button 
              onClick={() => refetchAttendance()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center text-gray-500 italic py-16">
            <p>No attendance data found for {NEPALI_MONTHS[selectedMonth]} in this class.</p>
          </div>
        ) : (
          <>
            <section className="space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-800 dark:text-white">
                  {selectedClass?.name ?? "Class"} monthly overview
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Attendance totals for {NEPALI_MONTHS[selectedMonth]}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  {
                    label: "Present Days",
                    value: monthlySummary.present,
                    detail: "Student attendance records",
                    icon: CheckCircle2,
                    iconClass:
                      "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300",
                  },
                  {
                    label: "Late Days",
                    value: monthlySummary.late,
                    detail: "Student attendance records",
                    icon: Clock3,
                    iconClass:
                      "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300",
                  },
                  {
                    label: "Absent Days",
                    value: monthlySummary.absent,
                    detail: "Student attendance records",
                    icon: XCircle,
                    iconClass:
                      "bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-300",
                  },
                  {
                    label: "School Running Days",
                    value: schoolRunningDays,
                    detail: "Unique days with attendance",
                    icon: CalendarDays,
                    iconClass:
                      "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300",
                  },
                ].map(({ label, value, detail, icon: Icon, iconClass }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#353535]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {label}
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                          {value}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg p-2 ${iconClass}`}
                      >
                        <Icon size={18} />
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">{detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Student attendance cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredStudents.map((student, idx) => {
                const summary = getSummary(student.Attendance);
                const fullName = getFullName(student.StudentId);
                const attendanceRate =
                  schoolRunningDays > 0
                    ? Math.round((summary.present / schoolRunningDays) * 100)
                    : 0;

                return (
                  <div
                    key={student.StudentId}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-[#353535]"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#2f2f2f]">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-200">
                          {idx + 1}
                        </div>
                        <span className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                          {fullName}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                          attendanceRate >= 75
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : attendanceRate >= 50
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                        }`}
                      >
                        {attendanceRate}%
                      </span>
                    </div>

                    <div className="min-h-16 p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {days.map(({ key, day }) => {
                          const statusVal =
                            student.Attendance[key]?.Status ?? "-";
                          const badgeClass =
                            statusVal === "P"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : statusVal === "A"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                              : statusVal === "L" || statusVal === "T"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                              : statusVal === "E"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                              : "bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-300";
                          const label =
                            STATUS_CONFIG[statusVal]?.label ?? statusVal;
                          return (
                            <div
                              key={key}
                              title={`Day ${day}: ${label}`}
                              className={`flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold ${badgeClass}`}
                            >
                              {day}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 border-t border-slate-100 px-4 py-3 text-center dark:border-slate-700">
                      <div>
                        <p className="text-xs font-bold text-emerald-600">
                          {summary.present}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500">Present</p>
                      </div>
                      <div className="border-x border-slate-100 dark:border-slate-700">
                        <p className="text-xs font-bold text-amber-600">
                          {summary.late}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500">Late</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-rose-600">
                          {summary.absent}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500">Absent</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 text-xs pt-2">
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 rounded text-xs font-semibold ${cfg.className}`}
                  >
                    {cfg.short}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {cfg.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {isReportActionDialogOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-pdf-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl dark:bg-[#353535]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="attendance-pdf-title" className="text-lg font-semibold">
                {reportAction === "print"
                  ? "Print Attendance PDF"
                  : "Export Attendance Workbook"}
              </h2>
              <button
                type="button"
                aria-label="Close PDF options"
                onClick={() => setIsReportActionDialogOpen(false)}
                disabled={isProcessingReport}
                className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-[#444]"
              >
                <X size={20} />
              </button>
            </div>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
              Report period: {NEPALI_MONTHS[selectedMonth]} {currentBsYear} BS
            </p>
            <label
              htmlFor="pdf-class"
              className="mb-1 block text-sm font-medium"
            >
              Choose class
            </label>
            <select
              id="pdf-class"
              value={pdfClassId}
              onChange={(event) => setPdfClassId(event.target.value)}
              disabled={isProcessingReport}
              className="mb-5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-[#2f2f2f]"
            >
              <option value="">Select a class</option>
              {allClasses?.map((classItem: IClass) => (
                <option key={classItem.id} value={classItem.id}>
                  {classItem.name}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap justify-end gap-2">
              {reportAction === "print" ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrintAllClasses}
                    disabled={isProcessingReport || !allClasses?.length}
                    className="rounded-lg border border-blue-600 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50 dark:text-blue-300 dark:hover:bg-[#444]"
                  >
                    {isProcessingReport ? "Preparing..." : "Print All Classes"}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintSelectedClass}
                    disabled={isProcessingReport || !pdfClassId}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isProcessingReport ? "Preparing..." : "Print Selected Class"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleExportAllClasses}
                    disabled={isProcessingReport || !allClasses?.length}
                    className="rounded-lg border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-[#444]"
                  >
                    {isProcessingReport ? "Preparing..." : "Export All Classes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportSelectedClass}
                    disabled={isProcessingReport || !pdfClassId}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {isProcessingReport ? "Preparing..." : "Export Selected Class"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AllAttendanceForm;