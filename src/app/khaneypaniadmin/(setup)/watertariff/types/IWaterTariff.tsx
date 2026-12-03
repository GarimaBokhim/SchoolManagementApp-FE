export interface WaterTariffResponse {
    id: string
    name: string
    effectiveFrom: string
    minUnits: number
    minCharges: number
    minCharge?: number
}

export interface WaterTariffPayload {
    name: string
    effectiveFrom: string
    minUnits: number
    minCharge: number
}
