'use client'

import { ProgramTypeResponse } from '../types/IProgramType'
import AddProgramType from './Add'

interface Props {
    visible: boolean
    onClose: () => void
    programType: ProgramTypeResponse | null
}

const EditProgramType = ({ visible, onClose, programType }: Props) => {
    if (!programType) return null

    return (
        <AddProgramType
            visible={visible}
            onClose={onClose}
            programType={programType}
        />
    )
}

export default EditProgramType
