'use client'

import { Printer, X } from 'lucide-react'
import { useRef } from 'react'
import { useGetAllExams } from '../../Exam/hooks'
import { IExam } from '../../Exam/types/IExams'
import { useGetClassById } from '../../Class/hooks'
import { useGetStudentById } from '@/app/enduser/(StudentManagement)/Student/hooks'
import { useGetSchoolById } from '@/app/admin/Setup/School/hooks'
import { useGetAttendenceCount } from '@/app/enduser/(StudentManagement)/_StudentAttendance/hooks'
import { useGetAllDistricts, useGetAllProvinces } from '../hooks/locationoHooks'
import { useGenerateMarkSheet, useGetExamResultById } from '../hooks'
import { IExamUpdateResult, ISubjectMark } from '../types/IExamResults'
import { useGetSubjectById } from '../../Subject/hooks'

interface Props {
  studentId: string
  examId: string
  examResultId?: string
  onClose: () => void
}

const resolveImageUrl = (path?: string | null) => {
  const value = path?.trim()
  if (!value || value === '-' || value.toLowerCase() === 'string') return null
  if (/^https?:\/\//i.test(value)) return value

  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim()
  if (!configuredUrl) return `/${value.replace(/^\/+/, '')}`

  try {
    const baseUrl = new URL(configuredUrl)
    baseUrl.pathname = ''
    baseUrl.search = ''
    baseUrl.hash = ''
    return `${baseUrl.toString().replace(/\/$/, '')}/${value.replace(/^\/+/, '')}`
  } catch {
    return `${configuredUrl.replace(/\/+$/, '')}/${value.replace(/^\/+/, '')}`
  }
}

const formatDate = (value?: string) =>
  value && !Number.isNaN(new Date(value).getTime())
    ? new Intl.DateTimeFormat('en-CA').format(new Date(value))
    : '-'

const reportCardStyles = `
  .report-card {
    width: 100%;
    max-width: 210mm;
    min-height: 297mm;
    margin: 0 auto;
    padding: 3mm;
    border: 2px solid #8b1e24;
    background: #fff;
    color: #111;
    font-family: "Times New Roman", Georgia, serif;
    font-size: 8pt;
    line-height: 1.15;
    box-sizing: border-box;
  }
  .sheet-inner {
    height: 290mm;
    min-height: 290mm;
    padding: 2mm;
    border: 1px solid #555;
    display: flex;
    flex-direction: column;
  }
  .school-header {
    display: grid;
    grid-template-columns: 24mm minmax(0, 1fr) 24mm;
    align-items: center;
    gap: 3mm;
    padding: 1mm 1mm 2mm;
    border-bottom: 3px double #333;
    text-align: center;
  }
  .school-seal {
    width: 22mm;
    height: 22mm;
    border: 1px solid #8b1e24;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: #672024;
    font-size: 7pt;
    font-weight: bold;
    line-height: 1;
    text-align: center;
  }
  .school-seal img { width: 100%; height: 100%; object-fit: contain; }
  .school-affiliation { min-height: 3mm; font-size: 6.5pt; font-weight: bold; }
  .school-name {
    margin: 1mm 0 0;
    color: #c83d4b;
    font-family: Arial, sans-serif;
    font-size: 17pt;
    font-weight: 800;
    line-height: 1.1;
    text-transform: uppercase;
  }
  .school-tagline {
    margin: 1mm auto;
    padding: 1mm 2mm;
    background: #fff1a8;
    font-size: 7pt;
    font-weight: bold;
  }
  .school-address { font-size: 8pt; font-weight: bold; }
  .school-contact {
    display: flex;
    justify-content: space-between;
    gap: 4mm;
    margin-top: 2mm;
    color: #355b54;
    font-size: 7pt;
    font-style: italic;
    font-weight: bold;
  }
  .report-title {
    padding: 1.5mm 0 1mm;
    text-align: center;
    line-height: 1.2;
  }
  .report-title h2 { margin: 0; font-size: 12pt; font-weight: bold; }
  .report-subtitle { margin: 1mm 0; font-size: 7pt; font-style: italic; }
  .report-class { margin: 0; font-size: 10pt; font-weight: bold; font-style: italic; }
  .student-fields { margin-top: 1mm; }
  .student-field-row {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 3mm;
    min-height: 6mm;
    align-items: end;
    border-bottom: 1px solid #aaa;
  }
  .student-name-row { grid-template-columns: 2fr 1fr; }
  .student-field {
    display: flex;
    align-items: end;
    gap: 1mm;
    min-width: 0;
  }
  .student-field strong { white-space: nowrap; font-size: 7.2pt; }
  .student-field span {
    flex: 1;
    min-width: 0;
    padding: 0 1mm 0.5mm;
    text-align: center;
    font-size: 8pt;
    font-style: italic;
    font-weight: bold;
  }
  .student-statement {
    display: flex;
    justify-content: space-between;
    gap: 2mm;
    padding: 1mm 0;
    border-bottom: 1px solid #555;
    font-size: 7pt;
    font-weight: bold;
  }
  .subject-table {
    width: 100%;
    margin-top: 1mm;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 7.2pt;
    flex: 1 1 auto;
  }
  .subject-table th, .subject-table td { border: 1px solid #555; }
  .subject-table th {
    height: 7mm;
    padding: 1mm;
    text-align: center;
    font-size: 6.5pt;
    font-weight: bold;
  }
  .subject-table thead th { background: #fafafa; }
  .subject-table td { height: 7mm; padding: 1mm; }
  .subject-table .serial-cell { width: 5%; text-align: center; font-style: italic; font-weight: bold; }
  .subject-table .subject-cell { width: 41%; text-align: left; font-style: italic; font-weight: bold; }
  .subject-table .credit-cell { width: 8%; text-align: center; font-weight: bold; }
  .subject-table .mark-cell { width: 7%; text-align: center; font-style: italic; }
  .subject-table .final-cell { width: 8%; text-align: center; font-style: italic; font-weight: bold; }
  .subject-table .gpa-cell { width: 9%; text-align: center; font-style: italic; }
  .subject-table .remarks-cell { width: 15%; text-align: center; color: #888; font-style: italic; }
  .subject-table .vertical-label {
    width: 5%;
    padding: 1mm 0;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    letter-spacing: 0.2mm;
  }
  .subject-table .gpa-summary td { height: 8mm; font-weight: bold; }
  .subject-table .gpa-summary td:first-child { text-align: right; }
  .no-subjects { height: 30mm; text-align: center; }
  .report-summary { margin-top: 2mm; }
  .summary-row {
    display: grid;
    grid-template-columns: 27mm 1fr;
    min-height: 6mm;
    margin-top: 1mm;
    border: 1px solid #777;
    background: #fffbed;
    font-size: 7pt;
  }
  .summary-label {
    display: flex;
    align-items: center;
    padding: 1mm 2mm;
    background: #d9b64f;
    border-right: 1px solid #777;
    font-weight: bold;
  }
  .summary-value { display: flex; align-items: center; padding: 1mm 2mm; }
  .signatures {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14mm;
    margin-top: 4mm;
    padding: 9mm 5mm 2mm;
    text-align: center;
    font-size: 7pt;
  }
  .signature-line { border-top: 1px solid #888; padding-top: 1mm; }
  .exam-date {
    display: grid;
    grid-template-columns: 27mm 1fr;
    min-height: 6mm;
    border: 1px solid #777;
    background: #fffbed;
    font-size: 7pt;
  }
  .exam-date strong { padding: 1mm 2mm; background: #d9b64f; border-right: 1px solid #777; }
  .exam-date span { padding: 1mm 2mm; }
  @media screen and (max-width: 700px) {
    .report-card { min-height: 0; padding: 2mm; }
    .sheet-inner { height: auto; min-height: 0; }
    .school-header { grid-template-columns: 16mm minmax(0, 1fr) 16mm; gap: 1.5mm; }
    .school-seal { width: 15mm; height: 15mm; }
    .school-name { font-size: clamp(10pt, 3.2vw, 17pt); }
    .student-field-row { grid-template-columns: 1fr 1fr; }
    .subject-table th { font-size: 5.5pt; }
    .subject-table td { font-size: 6pt; }
  }
`

const SubjectRow = ({
  mark,
  examResult,
  index,
}: {
  mark: ISubjectMark
  examResult?: IExamUpdateResult
  index: number
}) => {
  const { data: subject } = useGetSubjectById(mark.subjectId)
  const marks = examResult?.marksObtained.find(
    (item) => item.subjectId === mark.subjectId
  )
  const markWithRemark = mark as ISubjectMark & { remarks?: string }

  return (
    <tr>
      <td className="serial-cell">{index + 1}</td>
      <td className="subject-cell">
        {subject?.name ?? '-'}
      </td>
      <td className="credit-cell">
        {subject?.creditHours ?? '-'}
      </td>
      <td className="mark-cell">
        {marks?.theoreticalMarks ?? '-'}
      </td>
      <td className="mark-cell">
        {marks?.practicalMarks ?? '-'}
      </td>
      <td className="final-cell">
        {mark.grade || mark.marksObtained}
      </td>
      <td className="gpa-cell">
        {mark.GPA || '-'}
      </td>
      <td className="remarks-cell">
        {markWithRemark.remarks || (mark.grade ? 'Good' : 'Pending')}
      </td>
    </tr>
  )
}

export default function NewGradeSheet({
  studentId,
  examId,
  examResultId,
  onClose,
}: Props) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const {
    data: markSheet,
    isLoading: isMarkSheetLoading,
    error: markSheetError,
  } = useGenerateMarkSheet(studentId, examId)
  const {
    data: examResult,
    isLoading: isExamResultLoading,
    error: examResultError,
  } = useGetExamResultById(examResultId ?? '')
  const { data: student } = useGetStudentById(studentId)
  const { data: exams } = useGetAllExams()
  const { data: school } = useGetSchoolById(markSheet?.schoolId ?? '')
  const { data: studentClass } = useGetClassById(student?.classId ?? '')
  const { data: attendance } = useGetAttendenceCount(studentId)
  const { data: districts } = useGetAllDistricts()
  const { data: provinces } = useGetAllProvinces()

  const examName = exams?.Items?.find(
    (exam: IExam) => exam.id === examId
  )?.name
  const districtName =
    districts?.Items?.find((district) => district.Id === student?.districtId)
      ?.districtNameInEnglish ?? '-'
  const provinceName =
    provinces?.Items?.find((province) => province.Id === student?.provinceId)
      ?.provinceNameInEnglish ?? '-'
  const schoolLogo = resolveImageUrl(school?.imageUrl)
  const studentName =
    [student?.firstName, student?.middleName, student?.lastName]
      .filter(Boolean)
      .join(' ') || '-'
  const attendanceDays = attendance?.totalRunningDays ?? 0
  const attendancePresent = attendance?.totalPresentDays ?? 0
  const attendancePercent = attendanceDays
    ? ((attendancePresent / attendanceDays) * 100).toFixed(1)
    : '0.0'
  const isLoading =
    isMarkSheetLoading ||
    (Boolean(examResultId) && isExamResultLoading)
  const loadError = markSheetError || examResultError
  const subjectMarks = markSheet?.MarksWithGrades ?? []
  const existingSubjectRows = Math.max(subjectMarks.length, 1)
  const blankSubjectRows = Math.max(0, 10 - existingSubjectRows)
  const resultText = markSheet?.division
    ? `${markSheet.division}${markSheet.grade ? ` (Overall Grade: ${markSheet.grade})` : ''}`
    : markSheet?.grade
      ? `Overall Grade: ${markSheet.grade}`
      : '-'

  const handlePrint = () => {
    const content = sheetRef.current?.outerHTML
    if (!content) {
      window.alert('Grade sheet content is not ready to print.')
      return
    }

    const printWindow = window.open('', '_blank', 'width=1000,height=900')
    if (!printWindow) {
      window.alert('Popup blocked. Please allow popups to print the grade sheet.')
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Student Report Card</title>
          <style>
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            html, body { margin: 0; padding: 0; background: #fff; }
            .report-card {
              width: 200mm !important;
              max-width: 200mm !important;
              height: 284mm !important;
              min-height: 284mm !important;
              margin: 0 auto !important;
              padding: 3mm !important;
              border: 2px solid #8b1e24 !important;
              box-shadow: none !important;
              color: #111827 !important;
              background: #fff !important;
              font-family: "Times New Roman", serif !important;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .sheet-inner { height: 277mm !important; min-height: 277mm !important; }
            thead { display: table-header-group; }
            tr { break-inside: avoid; page-break-inside: avoid; }
            @page { size: A4 portrait; margin: 4mm; }
            @media print {
              html, body { width: 202mm; height: 289mm; margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          ${content}
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 500);
            };
          <\/script>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
  }

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3">
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-lg font-semibold">New Grade Sheet Preview</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={isLoading || Boolean(loadError)}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer size={16} />
              Print A4
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close grade sheet preview"
              className="rounded p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        {(isLoading || loadError) && (
          <p
            role={loadError ? 'alert' : 'status'}
            className={`px-4 py-2 text-sm ${loadError ? 'text-red-600' : 'text-gray-600'}`}
          >
            {loadError
              ? `Unable to load grade sheet: ${loadError.message}`
              : 'Loading grade sheet details…'}
          </p>
        )}
        <div className="overflow-auto bg-gray-100 p-4">
          <section
            ref={sheetRef}
            className="report-card"
            style={{
              width: '100%',
              maxWidth: '210mm',
              minHeight: '297mm',
              boxSizing: 'border-box',
            }}
          >
            <style>{reportCardStyles}</style>
            <div className="sheet-inner">
              <header className="school-header">
                <div className="school-seal">
                  {schoolLogo ? (
                    <img src={schoolLogo} alt={`${school?.name ?? 'School'} logo`} />
                  ) : (
                    <span>{school?.shortName?.slice(0, 3) || 'SCHOOL'}</span>
                  )}
                </div>
                <div>
                  <div className="school-affiliation">SCHOOL REPORT CARD</div>
                  <h1 className="school-name">{school?.name || 'School'}</h1>
                  <p className="school-tagline">
                    {school?.shortName || school?.name || 'School'}
                  </p>
                  <p className="school-address">{school?.address || '-'}</p>
                  <div className="school-contact">
                    <span>Phone No.: {school?.contactNumber || '-'}</span>
                    <span>Email: {school?.email || '-'}</span>
                  </div>
                </div>
                <div className="school-seal">
                  <span>Emblem<br />{school?.shortName || 'School'}</span>
                </div>
              </header>

              <div className="report-title">
                <h2>REPORT CARD</h2>
                <p className="report-subtitle">
                  (Issued by School as per Curriculum Development Centre &amp; Grade Ledger)
                </p>
                <p className="report-class">
                  {examName || 'Examination'} : {studentClass?.name || student?.className || '-'}
                </p>
              </div>

              <div className="student-fields">
                <div className="student-field-row" style={{ gridTemplateColumns: '1fr' }}>
                  <div className="student-field">
                    <strong>THE GRADE(S) SECURED BY</strong>
                    <span>{studentName}</span>
                  </div>
                </div>
                <div className="student-field-row">
                  <div className="student-field">
                    <strong>DATE OF BIRTH</strong>
                    <span>{formatDate(student?.dateOfBirth)}</span>
                  </div>
                  <div className="student-field">
                    <strong>SYMBOL NO.</strong>
                    <span>{student?.admissionNumber || '-'}</span>
                  </div>
                  <div className="student-field">
                    <strong>GRADE</strong>
                    <span>{studentClass?.name || student?.className || '-'}</span>
                  </div>
                </div>
                <div className="student-field-row">
                  <div className="student-field">
                    <strong>SCHOOL</strong>
                    <span>{school?.name || '-'}</span>
                  </div>
                  <div className="student-field">
                    <strong>DISTRICT</strong>
                    <span>{districtName}</span>
                  </div>
                  <div className="student-field">
                    <strong>REG. NO.</strong>
                    <span>{student?.registrationNumber || '-'}</span>
                  </div>
                </div>
                <div className="student-field-row">
                  <div className="student-field">
                    <strong>PROVINCE</strong>
                    <span>{provinceName}</span>
                  </div>
                  <div className="student-field" style={{ gridColumn: 'span 2' }}>
                    <strong>IN THE</strong>
                    <span>{examName || '-'}</span>
                  </div>
                </div>
                <div className="student-statement">
                  <span>{formatDate(markSheet?.createdAt)}</span>
                  <span>ARE GIVEN BELOW:</span>
                </div>
              </div>

              <table className="subject-table">
                <colgroup>
                  <col style={{ width: '5%' }} />
                  <col style={{ width: '41%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '7%' }} />
                  <col style={{ width: '7%' }} />
                  <col style={{ width: '8%' }} />
                  <col style={{ width: '9%' }} />
                  <col style={{ width: '15%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th rowSpan={2} className="vertical-label">SERIAL NUMBER</th>
                    <th rowSpan={2}>SUBJECTS</th>
                    <th rowSpan={2}>CREDIT<br />HOUR</th>
                    <th colSpan={3}>OBTAINED GRADE</th>
                    <th rowSpan={2}>GRADE<br />POINT</th>
                    <th rowSpan={2}>REMARKS</th>
                  </tr>
                  <tr>
                    <th>TH</th>
                    <th>PR</th>
                    <th>FINAL</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectMarks.length ? (
                    subjectMarks.map((mark, index) => (
                      <SubjectRow
                        key={mark.subjectId}
                        mark={mark}
                        examResult={examResult}
                        index={index}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="no-subjects">
                        {isLoading ? 'Loading subject results…' : 'No subject results available.'}
                      </td>
                    </tr>
                  )}
                  {Array.from({ length: blankSubjectRows }, (_, index) => (
                    <tr key={`blank-${index}`} className="blank-subject">
                      {Array.from({ length: 8 }, (_, cellIndex) => (
                        <td key={cellIndex} />
                      ))}
                    </tr>
                  ))}
                  <tr className="gpa-summary">
                    <td colSpan={6}>GRADE POINT AVERAGE (GPA):</td>
                    <td className="gpa-cell">{markSheet?.GPA || '-'}</td>
                    <td />
                  </tr>
                </tbody>
              </table>

              <div className="report-summary">
                <div className="summary-row">
                  <strong className="summary-label">Attendance</strong>
                  <span className="summary-value">
                    {attendancePresent} / {attendanceDays} Days ({attendancePercent}%) · Present
                  </span>
                </div>
                <div className="summary-row">
                  <strong className="summary-label">Result</strong>
                  <span className="summary-value">{resultText}</span>
                </div>
                <div className="summary-row">
                  <strong className="summary-label">Remarks</strong>
                  <span className="summary-value">{markSheet?.remarks || '-'}</span>
                </div>
              </div>

              <div className="signatures">
                {['CLASS TEACHER', 'EXAMINATION I/C', 'PRINCIPAL'].map((role) => (
                  <div key={role} className="signature-line">{role}</div>
                ))}
              </div>
              <div className="exam-date">
                <strong>Exam Result Date</strong>
                <span>{formatDate(markSheet?.createdAt)} · {examName || '-'}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
