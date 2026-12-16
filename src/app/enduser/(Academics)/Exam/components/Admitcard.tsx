/* eslint-disable @next/next/no-img-element */
'use client'

import React, { forwardRef } from 'react'
import { IStudent } from '@/app/enduser/(StudentManagement)/Student/types/IStudents'
import { IExam, IExamSubjects } from '../types/IExams'
import { IParent } from '@/app/enduser/(StudentManagement)/_Parent/types/IParents'
import { ISchool } from '@/app/admin/Setup/School/types/ISchool'

type ClassDetail = { name: string }
type SubjectDetail = { id?: string; subjectName?: string; name?: string }

type AdmitCardProps = {
  student: IStudent
  exam?: IExam
  schoolDetail?: ISchool | null
  classDetail?: ClassDetail
  parent?: IParent | null
  subjects?: SubjectDetail[]
  showRoutine?: boolean
}

const formatDate = (date?: Date | string): string => {
  if (!date) return '—'
  const value = String(date).slice(0, 10)
  return value
}

const studentName = (student: IStudent) =>
  [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(' ')

const resolveSchoolLogoUrl = (value?: string | null): string | null => {
  const path = value?.trim()
  if (!path || path === '-' || path.toLowerCase() === 'string') return null
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path

  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim()
  if (!apiUrl) return `/${path.replace(/^\/+/, '')}`

  try {
    const base = new URL(apiUrl)
    base.pathname = ''
    base.search = ''
    base.hash = ''
    return `${base.toString().replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`
  } catch {
    return `${apiUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  }
}

const AdmitCard = forwardRef<HTMLDivElement, AdmitCardProps>(
  ({ student, exam, schoolDetail, classDetail, parent, subjects = [], showRoutine = false }, ref) => {
    const examSubjects = (exam?.examSubjects ?? (exam as any)?.ExamSubjectDTOs ?? []) as IExamSubjects[]
    const schoolLogoData = schoolDetail as
      | (ISchool & { ImageUrl?: string; LogoUrl?: string; logo?: string })
      | null
      | undefined
    const schoolLogoUrl = resolveSchoolLogoUrl(
      schoolLogoData?.imageUrl ??
        schoolLogoData?.ImageUrl ??
        schoolLogoData?.LogoUrl ??
        schoolLogoData?.logo ??
        (typeof schoolLogoData?.logoUrl === 'string' ? schoolLogoData.logoUrl : null)
    )
    const getSubjectName = (subjectId: string) => {
      const subject = subjects.find((item) => item.id === subjectId)
      return subject?.subjectName ?? subject?.name ?? 'Subject'
    }

    return (
      <div ref={ref} className="w-full min-w-0 bg-white text-slate-800 font-sans border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <header className="relative flex min-h-[96px] items-center justify-center bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 px-24 py-5 text-white">
          <div className="absolute left-5 top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white/10">
            {schoolLogoUrl && (
              <img
                src={schoolLogoUrl}
                alt={`${schoolDetail?.name ?? 'School'} logo`}
                onError={(event) => { event.currentTarget.style.display = 'none' }}
                className="h-full w-full object-contain p-1"
              />
            )}
          </div>
          <div className="min-w-0 w-full text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-cyan-200">{schoolDetail?.address ?? 'School Examination'}</p>
            <h1 className="mt-1 text-xl font-bold tracking-wide">{schoolDetail?.name ?? 'School Name'}</h1>
            <p className="mt-1 text-xs text-blue-100">{schoolDetail?.contactNumber ?? ''}</p>
          </div>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full border border-white/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">Admit Card</div>
        </header>

        <div className="p-6">
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">{exam?.name ?? 'Examination'}</p>
              <p className="mt-1 text-sm text-slate-500">Official student examination pass</p>
            </div>
            <div className="rounded-lg bg-blue-50 px-4 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">Class</p>
              <p className="text-sm font-bold text-slate-800">{classDetail?.name ?? '—'}</p>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_104px] gap-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              {[
                ['Student Name', studentName(student)],
                ['Symbol / Registration No.', student.registrationNumber],
                ['Admission No.', student.admissionNumber],
                ['Section', student.classSectionId],
                ['Date of Birth', formatDate(student.dateOfBirth)],
                ['Parent / Guardian', parent?.fullName],
              ].map(([label, value]) => (
                <div key={label} className="border-b border-slate-100 pb-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{value || '—'}</p>
                </div>
              ))}
            </div>
            <img
              src={student.imageUrl || student.studentImg?.toString() || (student.genderStatus === 2 ? '/assets/female.png' : '/assets/male.png')}
              className="h-32 w-[104px] rounded-xl border border-slate-200 object-cover"
              alt="Student"
            />
          </div>

          <div className="mt-7 flex items-end justify-between gap-6">
            <p className="text-xs text-slate-500">Please bring this card on every examination day.</p>
            <div className="min-w-40 border-t border-slate-400 pt-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">Principal Signature</div>
          </div>
        </div>

        {showRoutine && (
          <section className="border-t-2 border-dashed border-slate-300 p-6">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700">Examination Schedule</p>
                <h2 className="text-lg font-bold text-slate-900">Exam Routine</h2>
              </div>
              <p className="text-xs text-slate-500">{exam?.name}</p>
            </div>
            <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs">
              <thead>
                <tr className="bg-slate-100 text-left text-[10px] uppercase tracking-wider text-slate-600">
                  <th className="w-[7%] border border-slate-200 px-2 py-2">#</th>
                  <th className="w-[33%] border border-slate-200 px-2 py-2">Subject</th>
                  <th className="w-[20%] border border-slate-200 px-2 py-2">Date</th>
                  <th className="w-[20%] border border-slate-200 px-2 py-2">Full (Th/Pr)</th>
                  <th className="w-[20%] border border-slate-200 px-2 py-2">Pass (Th/Pr)</th>
                </tr>
              </thead>
              <tbody>
                {examSubjects.map((item, index) => (
                  <tr key={item.examSubjectId ?? item.subjectId ?? index}>
                    <td className="break-words border border-slate-200 px-2 py-2">{index + 1}</td>
                    <td className="break-words border border-slate-200 px-2 py-2 font-semibold">{getSubjectName(item.subjectId)}</td>
                    <td className="break-words border border-slate-200 px-2 py-2 font-semibold">{formatDate(item.examDate)}</td>
                    <td className="break-words border border-slate-200 px-2 py-2">{item.fullMarksTh} / {item.fullMarksPr}</td>
                    <td className="break-words border border-slate-200 px-2 py-2">{item.passMarksTh} / {item.passMarksPr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[10px] text-slate-500">Students should arrive at least 15 minutes before the scheduled examination.</p>
          </section>
        )}
      </div>
    )
  }
)

AdmitCard.displayName = 'AdmitCard'
export default AdmitCard
