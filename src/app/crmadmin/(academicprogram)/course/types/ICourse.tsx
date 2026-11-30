
export interface AddCoursePayload {
    title: string
    studyLevel: number
    tuationFee: number
    currency: string
    universityId: string | null
    programTypeId: string
}



export interface AddCourseResponse {
    title: string
    studyLevel: number
    tuationFee: number
    currency: string
    universityId: string
    programTypeId: string
}



export interface CourseResponse {
    id: string
    title: string
    studyLevel: number
    tuationFee: number
    currency: string
    universityId: string
    programTypeId: string
    universityName: string
}




export interface UpdateCoursePayload {
    id: string
    title: string
    studyLevel: number
    tuationFee: number
    currency: string
    universityId: string
    programTypeId: string
}
