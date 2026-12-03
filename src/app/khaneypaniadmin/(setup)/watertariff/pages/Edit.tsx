'use client'

import { WaterTariffResponse } from '../types/IWaterTariff'
import AddWaterTariff from './Add'

interface Props {
    visible: boolean
    onClose: () => void
    waterTariff: WaterTariffResponse | null
}

const EditWaterTariff = ({ visible, onClose, waterTariff }: Props) => {
    if (!waterTariff) return null

    return (
        <AddWaterTariff
            visible={visible}
            onClose={onClose}
            waterTariff={waterTariff}
        />
    )
}

export default EditWaterTariff
