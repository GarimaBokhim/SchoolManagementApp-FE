/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { Icon } from '@iconify/react'
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  CSSProperties,
} from 'react'
import adi from '../../../public/assets/adi.jpg'
import {
  BadgeCent,
  Banknote,
  BookCheck,
  BookOpen,
  BriefcaseBusiness,
  Calculator,
  ChevronDown,
  ChevronRight,
  Factory,
  Hand,
  LogOut,
  LucideProps,
  NotebookPen,
  SheetIcon,
  User,
  UserCog,
  Users,
  Home,
  Navigation,
  School,
  LockKeyholeOpen,
  Settings,
  NotepadText,
  School2Icon,
  Notebook,
  GiftIcon,
  NotepadTextDashedIcon,
  Package,
  UserRound,
  MessageSquare,
  Globe,
  Search,
  X,
  ChartNoAxesCombined

} from 'lucide-react'
import { ISidebar } from '@/types/ISidebar'
import { usePermissions } from '@/context/auth/PermissionContext'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import DialogButton from '../Buttons/DialogButton'
import { useSidebar } from '@/context/SidebarContext'
import Image from 'next/image'
import { useGetMenuStatus } from '@/app/SuperAdmin/navigation/menu/hooks'
import { Portal } from 'radix-ui'
import { useTranslation } from 'react-i18next'

type Props = {
  sideBarItems: ISidebar
  // All optional — defaults match existing school management colors exactly
  primaryColor?: string // active text + border color
  activeBg?: string // active item background
  activeSubBg?: string // active sub-item background
  containerClassName?: string // controls dark bg — e.g. "dark:bg-[#161B27]" for CRM
  containerStyle?: CSSProperties
}

// Read + parse localStorage synchronously on first client render so we don't
// have a render pass where `role` is '' for logged-in users (this was causing
// links to be built without the /enduser prefix and active-state matches to
// silently fail on first paint / after fast client-side navigations).
const readStoredUser = (): any => {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('userDetails')
    return raw ? JSON.parse(raw) : null
  } catch (err) {
    console.error('Failed to parse user details:', err)
    return null
  }
}

const Sidebar: React.FC<Props> = ({
  sideBarItems,
  primaryColor = '#035BBA', // school management default
  activeBg = '#CCE3FC', // school management default
  activeSubBg = '#e5f1fe', // school management default
  containerClassName = '', // school management default
  containerStyle,
}) => {
  const { setMenuStatus } = usePermissions()
  const { isOpen, searchQuery, setSearchQuery } = useSidebar()
  const { t, i18n } = useTranslation('dashboard')
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false) // Add this to fix hydration
  const pathname = usePathname()
  const parts = pathname.split('/').filter(Boolean)
  const pathAfterFirst = `/${parts.slice(1).join('/')}`
  const navigate = useRouter()
  const [storedUser, setStoredUser] = useState<any>(null)
  const [submenuTop, setSubmenuTop] = useState<number>(0)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  useEffect(() => {
    setMounted(true)
    setStoredUser(readStoredUser())
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'userDetails') setStoredUser(readStoredUser())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const role = storedUser?.role || ''
  const lowerRole = role?.toLowerCase() || ''
  const translateMenuLabel = (label: string, routeName?: string) => {
    const candidates = [label, routeName]
      .filter((value): value is string => Boolean(value))
      .flatMap((value) => [
        value,
        value
          .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
          .replace(/[_-]+/g, ' ')
          .trim(),
      ])

    for (const candidate of candidates) {
      const dashboardKey = `navigation.${candidate}`
      if (i18n.exists(dashboardKey, { ns: 'dashboard' })) {
        return t(dashboardKey, { ns: 'dashboard' })
      }

      if (i18n.exists(candidate, { ns: 'translation' })) {
        return t(candidate, { ns: 'translation', defaultValue: label })
      }
    }

    return label
  }

  const withRolePrefix = (path: string = '') => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`
    let prefix = ''
    if (lowerRole === 'superadmin') prefix = 'superadmin'
    else if (lowerRole === 'admin') prefix = 'admin'
    else if (lowerRole === 'crm') prefix = 'crm'
    else if (lowerRole === 'enduser') prefix = 'enduser'
    else if (lowerRole === 'crmadmin') prefix = 'crmadmin'
    else prefix = lowerRole
    return `/${prefix}${cleanPath}`
  }

  const currentSubModule = (sideBarItems?.module ?? [])
    .flatMap((module) => module.subModulesResponse ?? [])
    .find((subModule) => subModule.targetUrl === pathAfterFirst)
  const activeSubModule = currentSubModule?.subModulesId
  const activeRole = currentSubModule?.role
  const { data: menuStatus } = useGetMenuStatus(activeSubModule, activeRole)

  useEffect(() => {
    if (lowerRole === 'superadmin' || lowerRole === 'developeruser') {
      setMenuStatus([
        {
          menuName: 'add',
          isActive: true,
          submoduleId: '',
          icon: '',
          targetUrl: '',
          role: '',
          rank: 0,
        },
        {
          menuName: 'edit',
          isActive: true,
          submoduleId: '',
          icon: '',
          targetUrl: '',
          role: '',
          rank: 0,
        },
        {
          menuName: 'delete',
          isActive: true,
          submoduleId: '',
          icon: '',
          targetUrl: '',
          role: '',
          rank: 0,
        },
        {
          menuName: 'assign',
          isActive: true,
          submoduleId: '',
          icon: '',
          targetUrl: '',
          role: '',
          rank: 0,
        },
      ])
    }
  }, [lowerRole, setMenuStatus])

  useEffect(() => {
    const storedMenuStatus = localStorage.getItem('menuStatus')
    if (storedMenuStatus) setMenuStatus(JSON.parse(storedMenuStatus))
  }, [setMenuStatus])

  useEffect(() => {
    if (activeSubModule && activeRole && menuStatus) {
      setMenuStatus(menuStatus)
      localStorage.setItem('menuStatus', JSON.stringify(menuStatus))
    }
  }, [activeSubModule, activeRole, menuStatus, setMenuStatus])

  useEffect(() => {
    if (!activeSection || isOpen) return
    const updatePosition = () => {
      const el = itemRefs.current[activeSection]
      if (el) setSubmenuTop(el.getBoundingClientRect().bottom)
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [activeSection, isOpen])

  const staticIcons: {
    [key: string]:
    | React.ForwardRefExoticComponent<
      Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
    >
    | React.ReactElement
  } = {
    Dashboard: Home,
    Navigation: Navigation,
    'Access Control': LockKeyholeOpen,
    'Institution SetUp': School,
    'Company SetUp': School2Icon,
    Students: Users,
    'Parents Information': (
      <Icon icon="mynaui:users-group" width="24" height="24" />
    ),
    Academics: BookOpen,
    'Fee and Accounting': Banknote,
    Finance: Banknote,
    Miscellaneous: GiftIcon,
    'Attendance Management': Hand,
    'Exam and Grading': BookCheck,
    'Class Management': NotebookPen,
    Certificate: NotepadText,
    'Staff Management': BriefcaseBusiness,
    User: User,
    Role: UserCog,
    Notice: Notebook,
    Inventory: Factory,
    Sales: BadgeCent,
    Report: SheetIcon,
    Account: Calculator,
    Setup: Settings,
    Applications: NotepadTextDashedIcon,
    'Academic Program': School,
    Services: Package,
    Consumer: UserRound,
    Employee: UserCog,
    Communication: MessageSquare,
    SetUp: Settings,
    Portal: Globe,
    'Assessment Analysis': ChartNoAxesCombined,

  }

  const sortByRank = (a: any, b: any) => (a.rank ?? 999) - (b.rank ?? 999)
  const handleLogout = () => navigate.push('/')

  const sortedModules = [...(sideBarItems?.module ?? [])]
    .sort(sortByRank)
    .map((item) => ({
      ...item,
      subModulesResponse: item.subModulesResponse
        ? [...item.subModulesResponse].sort(sortByRank)
        : [],
    }))

  const navLinks = sortedModules.map((item) => ({
    name: item.name,
    url: item.targetUrl,
    key: item.targetUrl,
    icon: staticIcons[item.name],
    subItems: item.subModulesResponse
      ? [...item.subModulesResponse].sort(sortByRank)
      : [],
    allowedRoles: [item.role],
  }))

  const visibleNavLinks = navLinks.filter((item) => {
    if (lowerRole === 'superadmin' || lowerRole === 'developeruser') {
      return (item.allowedRoles ?? [])
        .map((allowedRole: string) => allowedRole?.toLowerCase())
        .includes(lowerRole)
    }
    return true
  })

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase()
  const searchResults = normalizedSearch
    ? visibleNavLinks.flatMap((item) =>
      item.subItems.flatMap((subItem, index) => {
        const resultUrl =
          typeof subItem.targetUrl === 'string' ? subItem.targetUrl.trim() : ''
        const translatedName = translateMenuLabel(
          subItem.name,
          subItem.routeName
        )
        const matchesQuery =
          subItem.name.toLocaleLowerCase().includes(normalizedSearch) ||
          translatedName.toLocaleLowerCase().includes(normalizedSearch)

        if (!resultUrl || !matchesQuery) return []

        return [{
          key: `submodule-${item.key}-${resultUrl}-${index}`,
          name: translatedName,
          parentName: translateMenuLabel(item.name),
          url: resultUrl,
        }]
      })
    )
    : []

  const openSearchResult = (result: (typeof searchResults)[number]) => {
    setSearchQuery('')
    navigate.push(
      lowerRole === 'superadmin' || lowerRole === 'developeruser'
        ? result.url
        : withRolePrefix(result.url)
    )
  }

  const toggleSection = (section: string) => {
    setActiveSection((prev) => (prev === section ? null : section))
  }

  const setItemRef = useCallback(
    (key: string) => (el: HTMLButtonElement | null) => {
      itemRefs.current[key] = el
    },
    []
  )

  if (!mounted) {
    return (
      <div
        className={`h-screen flex flex-col bg-white border-r border-gray-200 shadow-sm
          transition-[width,background-color,border-color] duration-300 ease-in-out overflow-hidden
          ${isOpen ? 'w-64' : 'w-16'}
          ${containerClassName || 'dark:bg-[#0A0A0A]'}`}
        style={containerStyle}
      />
    )
  }

  return (
    <div
      className={`h-screen flex flex-col bg-white border-r border-gray-200 shadow-sm
        transition-[width,background-color,border-color] duration-300 ease-in-out overflow-hidden
        ${isOpen ? 'w-64' : 'w-16'}
        ${containerClassName || 'dark:bg-[#0A0A0A]'}`}
      style={containerStyle}
    >
      <div className={`flex items-center justify-between ${isOpen ? 'flex-row gap-3 px-4' : 'flex-col gap-2 px-2 md:flex-row md:px-4'} py-2 text-gray-800 dark:text-white bg-white dark:bg-inherit shadow-sm border-y dark:border-white`}>
        <div className={`flex min-w-0 items-center space-x-3 ${isOpen ? 'w-auto justify-start' : 'w-full justify-center md:w-auto md:justify-start'}`}>
          <Image
            src={adi}
            alt="User"
            width={30}
            className="rounded-full w-[2.5rem] h-[2.5rem] object-cover cursor-pointer bg-amber-200"
            priority
          />
          {isOpen && (
            <span className="text-md font-semibold">
              {lowerRole === 'enduser' ? t('navigation.enduser') : role}
            </span>
          )}
        </div>
        <div className={`flex justify-center ${isOpen ? 'w-auto' : 'w-full md:w-auto'}`}>
          <DialogButton
            icon={<LogOut className="hover:text-red-500 transition-colors" />}
            onConfirm={handleLogout}
            content={t('navigation.logoutConfirmation')}
          />
        </div>
      </div>

      {isOpen && (
        <div className="relative mx-2 mt-3">
          <Search
            size={16}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearchQuery('')
              if (event.key === 'Enter' && searchResults[0]) {
                openSearchResult(searchResults[0])
              }
            }}
            placeholder={t('navigation.searchMenu')}
            aria-label={t('navigation.searchLabel')}
            className="w-full rounded-md border border-gray-300 bg-white py-2 pl-8 pr-8 text-sm text-gray-800 outline-none placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-[#353535] dark:text-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t('navigation.clearSearch')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 dark:hover:text-white"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {isOpen && normalizedSearch ? (
        <div className="mt-2 flex-1 space-y-1 overflow-y-auto px-2 pb-2">
          {searchResults.length ? (
            searchResults.map((result) => (
              <button
                type="button"
                key={result.key}
                onClick={() => openSearchResult(result)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-200 dark:text-gray-100 dark:hover:bg-gray-700"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{result.name}</span>
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                    {result.parentName}
                  </span>
                </span>
                <ChevronRight size={16} className="ml-2 shrink-0" />
              </button>
            ))
          ) : (
            <p className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
              {t('navigation.noSearchResults')}
            </p>
          )}
        </div>
      ) : (
        <div className="flex-1 mt-4 px-2 overflow-y-auto space-y-1">
          {visibleNavLinks.map((item) => {
            const hasSubItems = item.subItems.length > 0
            const isOpenSection = activeSection === item.key
            const hasActiveChild = item.subItems.some(
              (child) => pathAfterFirst === child.targetUrl
            )
            const active = pathAfterFirst === item.url
            if (!hasSubItems) {
              return (
                <Link
                  key={item.key || item.name}
                  href={
                    lowerRole === 'superadmin' || lowerRole === 'developeruser'
                      ? item.url
                      : withRolePrefix(item.url)
                  }
                  className={`group relative flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-100 ease
                    ${active
                      ? 'font-semibold rounded-l-none'
                      : 'text-gray-600 hover:bg-gray-300 dark:text-white hover:text-gray-800 dark:hover:text-black'
                    }`}
                  style={
                    active
                      ? { backgroundColor: activeBg, color: primaryColor }
                      : {}
                  }
                >
                  {active && (
                    <span
                      className="absolute left-0 top-0 h-full w-[3px] rounded-r-lg"
                      style={{ backgroundColor: primaryColor }}
                    />
                  )}
                  {item.icon &&
                    (React.isValidElement(item.icon)
                      ? item.icon
                      : React.createElement(item.icon, { size: 18 }))}
                  {isOpen && (
                    <span className="transition-opacity duration-300 ease-in-out opacity-100">
                      {translateMenuLabel(item.name)}
                    </span>
                  )}
                </Link>
              )
            }

            return (
              <div key={item.key || item.name} className="relative group">
                <button
                  ref={setItemRef(item.key)}
                  data-key={item.key}
                  onClick={() => toggleSection(item.key)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium transition-all duration-100 ease-in-out
                    ${hasActiveChild
                      ? 'font-semibold rounded-l-none'
                      : 'text-gray-600 hover:bg-gray-300 dark:text-white hover:text-gray-800 dark:hover:text-black'
                    }`}
                  style={
                    hasActiveChild
                      ? { backgroundColor: activeBg, color: primaryColor }
                      : {}
                  }
                >
                  {hasActiveChild && (
                    <span
                      className="absolute left-0 top-0 h-full w-[3px] rounded-r-lg"
                      style={{ backgroundColor: primaryColor }}
                    />
                  )}
                  <div className="flex items-center gap-3">
                    {item.icon &&
                      (React.isValidElement(item.icon)
                        ? item.icon
                        : React.createElement(item.icon, { size: 18 }))}
                    {isOpen && (
                      <span className="transition-all duration-100 ease-in-out">
                        {translateMenuLabel(item.name)}
                      </span>
                    )}
                  </div>
                  {isOpen && (
                    <span>
                      {isOpenSection ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </span>
                  )}
                </button>

                {isOpen && (
                  <div
                    className={`ml-3 mt-1 flex flex-col gap-1 overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out
                      ${isOpenSection ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                    {item.subItems.map((subItem, index) => {
                      const activeSub = pathAfterFirst === subItem.targetUrl
                      return (
                        <Link
                          key={`${subItem.targetUrl}-${subItem.subModulesId || index}`}
                          href={
                            lowerRole === 'superadmin' ||
                              lowerRole === 'developeruser'
                              ? subItem.targetUrl
                              : withRolePrefix(subItem.targetUrl)
                          }
                          className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ml-4 transition-colors
                            ${activeSub
                              ? 'font-medium'
                              : 'text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-400 dark:text-[#e2e2e2] hover:text-gray-800 dark:hover:text-black'
                            }`}
                          style={
                            activeSub
                              ? {
                                backgroundColor: activeSubBg,
                                color: primaryColor,
                              }
                              : {}
                          }
                        >
                          {isOpen && (
                            <span className="transition-all duration-300 ease-in-out">
                              {translateMenuLabel(subItem.name, subItem.routeName)}
                            </span>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                )}

                {!isOpen &&
                  isOpenSection &&
                  item.subItems.length > 0 &&
                  activeSection === item.key && (
                    <div
                      className={`fixed z-[9999] left-[4rem] bg-white shadow-lg border rounded-md min-w-[180px] ${containerClassName}`}
                      style={{ top: `${submenuTop}px` }}
                      onMouseEnter={() => setActiveSection(item.key)}
                    >
                      {item.subItems.map((subItem, index) => (
                        <Link
                          key={`floating-${subItem.targetUrl}-${subItem.subModulesId || index}`}
                          href={
                            lowerRole === 'superadmin' ||
                              lowerRole === 'developeruser'
                              ? subItem.targetUrl
                              : withRolePrefix(subItem.targetUrl)
                          }
                          className="flex items-center px-4 py-2 text-sm whitespace-nowrap hover:bg-gray-200 dark:hover:bg-gray-400 dark:text-white"
                          style={
                            pathAfterFirst === subItem.targetUrl
                              ? {
                                backgroundColor: activeSubBg,
                                color: primaryColor,
                                fontWeight: 500,
                              }
                              : {}
                          }
                        >
                          {translateMenuLabel(subItem.name, subItem.routeName)}
                        </Link>
                      ))}
                    </div>
                  )}
              </div>
            )
          })}
        </div>
      )}

      {isOpen && (
        <div className="p-4 border-t border-gray-200 hidden md:block">
          <p className="text-xs text-gray-500">
            © 2025 {t('navigation.schoolManagementSystem')}
          </p>
        </div>
      )}
    </div>
  )
}

export default Sidebar
