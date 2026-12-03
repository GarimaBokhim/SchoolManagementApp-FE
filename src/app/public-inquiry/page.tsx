'use client'

import Image from 'next/image'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { AxiosError } from 'axios'
import {
    Building2,
    CheckCircle2,
    GraduationCap,
    Mail,
    MapPin,
    Phone,
} from 'lucide-react'
import AddInquiryForm from '@/app/crm/(applications)/visitor/components/AddInquiryForm'
import { AddInquiryPayload } from '@/app/crm/(applications)/visitor/types/IVisitors'
import { useGetSchoolById } from '@/app/admin/Setup/School/hooks'

const PUBLIC_INQUIRY_SCHOOL_ID = 'c1c6afe5-469c-4a51-bfe8-f7c38de48735'

const getLogoUrl = (imageUrl?: string | null): string | null => {
    const value = imageUrl?.trim()
    if (!value || value === '-' || value.toLowerCase() === 'string') return null
    if (/^https?:\/\//i.test(value)) return value
    if (value.startsWith('/api/assets/')) return value

    const path = value
        .replace(/^\/+/, '')
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/')

    return `/api/assets/${path}`
}

export default function PublicInquiryPage() {
    const [submitted, setSubmitted] = useState(false)
    const [logoFailed, setLogoFailed] = useState(false)
    const {
        data: school,
        isLoading: isSchoolLoading,
        isError: isSchoolError,
        error: schoolError,
    } =
        useGetSchoolById(PUBLIC_INQUIRY_SCHOOL_ID)
    const schoolErrorStatus = (schoolError as AxiosError | null)?.response?.status

    const form = useForm<AddInquiryPayload>({
        defaultValues: {
            fullName: '',
            email: '',
            dateOfBirth: '',
            gender: 0,
            contactNumber: '',
            permanentAddress: '',
            educationLevel: 0,
            englishProficiency: 0,
            bandScore: 0,
            languageRemarks: '',
            skillOrTrainingName: '',
            institutionName: '',
            trainingRemarks: '',
            trainingStartDate: '',
            trainingEndDate: '',
            completionYear: '',
            currentGpa: '',
            previousAcademicQualification: '',
            source: '',
            feedBackOrSuggestion: '',
            countries: [],
        },
    })

    const logoUrl = getLogoUrl(school?.imageUrl)

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {logoUrl && !logoFailed ? (
                                <Image
                                    src={logoUrl}
                                    alt={`${school?.name ?? 'School'} logo`}
                                    width={64}
                                    height={64}
                                    unoptimized
                                    className="h-full w-full object-contain"
                                    onError={() => setLogoFailed(true)}
                                />
                            ) : (
                                <GraduationCap className="h-9 w-9 text-blue-700" aria-hidden="true" />
                            )}
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                                {school?.shortName || 'Admissions'}
                            </p>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                {school?.name || 'Study Abroad Inquiry'}
                            </h1>
                            {school?.contactPerson && (
                                <p className="mt-1 text-sm text-slate-500">
                                    Admissions contact: {school.contactPerson}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-5">
                        {school?.contactNumber && (
                            <a className="inline-flex items-center gap-2 hover:text-blue-700" href={`tel:${school.contactNumber}`}>
                                <Phone className="h-4 w-4 text-blue-700" aria-hidden="true" />
                                {school.contactNumber}
                            </a>
                        )}
                        {school?.email && (
                            <a className="inline-flex items-center gap-2 hover:text-blue-700" href={`mailto:${school.email}`}>
                                <Mail className="h-4 w-4 text-blue-700" aria-hidden="true" />
                                {school.email}
                            </a>
                        )}
                        {school?.address && (
                            <span className="inline-flex items-center gap-2">
                                <MapPin className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                                {school.address}
                            </span>
                        )}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
                <section className="mb-7 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-blue-700 px-6 py-7 text-white shadow-sm sm:px-9 sm:py-9">
                    <div className="flex items-start gap-4">
                        <div className="hidden rounded-xl bg-white/10 p-3 sm:block">
                            <Building2 className="h-7 w-7" aria-hidden="true" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-100">
                                Your next chapter starts here
                            </p>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                Tell us about your study plans
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                                Complete the form below and our team will use your details to help you explore suitable countries, universities, and courses.
                            </p>
                        </div>
                    </div>
                </section>

                {isSchoolLoading && (
                    <p className="mb-4 text-sm text-slate-500" role="status">
                        Loading organization contact details...
                    </p>
                )}
                {isSchoolError && (
                    <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
                        {schoolErrorStatus === 401
                            ? 'The school profile API returned 401. The backend must allow anonymous access to this school record for the public letterhead.'
                            : 'Organization contact details could not be loaded. You can still submit the inquiry; please refresh to retry the letterhead.'}
                    </p>
                )}

                {submitted ? (
                    <section className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
                        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" />
                        <h2 className="mt-4 text-2xl font-bold">Thank you for your inquiry</h2>
                        <p className="mx-auto mt-2 max-w-xl text-slate-600">
                            Your details have been submitted to {school?.name || 'our admissions team'}. Our team will be in touch using the contact information you provided.
                        </p>
                        <button
                            type="button"
                            onClick={() => setSubmitted(false)}
                            className="mt-6 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            Submit another inquiry
                        </button>
                    </section>
                ) : (
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <AddInquiryForm
                            form={form}
                            onClose={() => setSubmitted(true)}
                            isPublic
                        />
                    </section>
                )}

                <footer className="mt-7 text-center text-xs text-slate-500">
                    Your information is shared with {school?.name || 'the admissions team'} to respond to your inquiry.
                </footer>
            </div>
        </div>
    )
}
