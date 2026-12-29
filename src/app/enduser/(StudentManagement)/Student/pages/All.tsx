'use client'
import { useState } from 'react'
import AllParent from '../../_Parent/pages/All'
import AllStudentForm from '../_components/AllStudentForm'
import AllStudentAttendance from '../../_StudentAttendance/pages/All'
import AllRegistration from '../../_Registration/pages/All'
import AllStudentPromote from '../../StudentPromote/pages/All'
const AllStudent = () => {
  const student = [
    // { id: 'parent', label: 'Parent', color: 'gray' },
    { id: 'student', label: 'Student', color: 'gray' },
    { id: 'attendance', label: 'Attendance', color: 'gray' },
    { id: 'registration', label: 'Registration', color: 'gray' },
    { id: 'promoteStudent', label: 'Promote Student', color: 'gray' },
  ]
  const [activeReport, setActiveReport] = useState<string>('parent')

  const renderStudent = () => {
    switch (activeReport) {
      // case 'parent':
      //   return (
      //     <div className=" text-center">
      //       <AllParent />
      //     </div>
      //   )
      case 'attendance':
        return (
          <div className=" text-center">
            <AllStudentAttendance />
          </div>
        )
      case 'registration':
        return (
          <div className=" text-center">
            <AllRegistration />
          </div>
        )
      case 'promoteStudent':
        return (
          <div className=" text-center">
            <AllStudentPromote />
          </div>
        )
      default:
        return (
          <div className=" text-center">
            <AllStudentForm />
          </div>
        )
    }
  }

  return (
    <div className="p-4 h-full ">
      <div className="bg-blue-100 rounded-t-xl px-4 pt-4 flex gap-1">
        {student.map((t) => {
          const isActive = activeReport === t.id

          return (
            <button
              key={t.id}
              onClick={() => setActiveReport(t.id)}
              className={
                'px-6 py-2 text-sm font-medium cursor-pointer' +
                (isActive
                  ? ' text-blue-700 border-b-2 border-blue-700 font-semibold'
                  : 'text-lue-600 hover:bg-blue-200 rounded-sm')
              }
            >
              {t.label}
            </button>
          )
        })}
      </div>
      <div className="border border-gray-200 dark:border-gray-700 rounded-b-lg h-[90%] px-2 p-6 bg-white dark:bg-gray-800 transition-all overflow-auto cursor-pointer">
        {renderStudent()}
      </div>
    </div>
  )
}

export default AllStudent
