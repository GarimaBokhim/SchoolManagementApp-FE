import { useForm } from 'react-hook-form'
import { IExam } from '../types/IExams'
import AddExamForm from '../components/AddExamForm'
import { useGetExamById } from '../hooks'

interface Props {
  visible: boolean
  onClose: () => void
  ExamId: string
}

const EditExam = ({ visible, onClose, ExamId }: Props) => {
  const { data: ExamData } = useGetExamById(ExamId)

  const form = useForm<IExam>({
    defaultValues: {
      name: ExamData?.name ?? '',
      examDate: undefined,
      totalMarks: ExamData?.totalMarks ?? 0,
      passingMarks: ExamData?.passingMarks ?? 0,
      isfinalExam: ExamData?.isfinalExam ?? true,
      classId: ExamData?.classId ?? '',
      schoolId: ExamData?.schoolId ?? '',
      examSubjects: [],
    },
  })

  if (!visible) return null

  return <AddExamForm form={form} onClose={onClose} ExamId={ExamId} />
}

export default EditExam
