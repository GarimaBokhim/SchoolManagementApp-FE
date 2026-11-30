'use client'

import { VisaTypeResponse } from '../types/IVisaType'
import AddVisaType from './Add'

interface Props {
    visible: boolean
    onClose: () => void
    visaType: VisaTypeResponse | null
}

const EditVisaType = ({ visible, onClose, visaType }: Props) => {
    if (!visaType) return null

    return (
        <AddVisaType
            visible={visible}
            onClose={onClose}
            visaType={visaType}
        />
    )
}

export default EditVisaType
