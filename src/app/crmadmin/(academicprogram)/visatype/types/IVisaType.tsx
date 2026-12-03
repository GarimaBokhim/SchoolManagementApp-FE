export interface VisaTypeResponse {
    id: string
    countryId: string
    visaCode: string
    visaName: string
}

export interface VisaTypePayload {
    countryId: string
    visaCode: string
    visaName: string
}
