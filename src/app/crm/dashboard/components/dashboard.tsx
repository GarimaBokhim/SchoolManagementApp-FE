'use client'
import React, { useEffect, useState } from 'react'
import StatsCard from './stats_card'
import StudentDestinations from './student_destination'
import UpcomingDeadlines from './upcomming_deadline'
import PopularPrograms from './popular_programs'
import StudentTable from './student_table'
import { useDashboardStats } from '../data/mock_data'
import DestinationsPieChart from './destinatinoPiechart'
import ConversionsSection from './conversationSection'
import AnnouncementsSection from './announcementSection'
import { useRouter } from 'next/navigation'
import SchoolInfoCard from './SchoolCard'
import DashboardGreeting from '@/components/dashboard/DashboardGreeting'
import { useTranslation } from 'react-i18next'

const Dashboard: React.FC = () => {
  const [authChecked, setAuthChecked] = useState(false)
  const [schoolId, setSchoolId] = useState('')
  const router = useRouter()
  const { t } = useTranslation('dashboard')

  // API stats — runs independently of auth check
  const { stats, isLoading: statsLoading } = useDashboardStats()
  const normalizedStats = stats.map((stat) => ({
    ...stat,
    count:
      typeof stat.count === 'number' || typeof stat.count === 'string'
        ? stat.count
        : Number(stat.count),
  }))
  const firstRowStats = normalizedStats.slice(0, 5)
  const secondRowStats = normalizedStats.slice(5, 10)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/')
      return
    }

    const userDetailsString = localStorage.getItem('userDetails')
    if (userDetailsString) {
      try {
        const parsed = JSON.parse(userDetailsString)
        setSchoolId(parsed.schoolId || '')
      } catch (e) {
        console.error('Failed to parse userDetails', e)
      }
    }

    setAuthChecked(true)
  }, [])

  // Block render until auth is verified
  if (!authChecked) {
    return (
      <div className="bg-[#FBFBFB] dark:bg-[#0A0A0A] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">{t('loading')} {t('pageTitle').toLowerCase()}...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0D1117] transition-colors duration-300">
      <div className="p-6 space-y-6">

        {/* School Info Card */}
        {schoolId ? (
          <SchoolInfoCard schoolId={schoolId} />
        ) : (
          <div className="space-y-4">
            <div className="dashboard-banner relative rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-md">
              <div className="grid grid-cols-1 lg:grid-cols-3">
                <DashboardGreeting className="justify-start lg:col-start-3" />
              </div>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 text-center">
              <p className="text-yellow-800 dark:text-yellow-200">
                {t('school.noSchoolSelected')}
              </p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {statsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-700 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {firstRowStats.map((stat, index) => (
                <StatsCard key={index} stat={stat} />
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {secondRowStats.map((stat, index) => (
                <StatsCard key={index} stat={stat} />
              ))}
            </div>
          </>
        )}

        {/* Pie Chart + Conversions + Announcements */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <DestinationsPieChart />
          <ConversionsSection />
          <AnnouncementsSection />
        </div>

        {/* Student Table */}
        <StudentTable />

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <PopularPrograms />
          <UpcomingDeadlines />
          <StudentDestinations />
        </div>

      </div>
    </div>
  )
}

export default Dashboard