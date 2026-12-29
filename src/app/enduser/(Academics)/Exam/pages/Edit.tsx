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
  const { data: ExamData, isLoading, isError } = useGetExamById(ExamId)

  const form = useForm<IExam>({
    defaultValues: {
      name: ExamData?.name ?? '',
      examDate: undefined,
      totalMarks: ExamData?.totalMarks ?? 0,
      passingMarks: ExamData?.passingMarks ?? 0,
      isfinalExam: ExamData?.isfinalExam ?? true,
      isAssessment: ExamData?.isAssessment ?? false,
      classId: ExamData?.classId ?? '',
      schoolId: ExamData?.schoolId ?? '',
      examSubjects: [],
    },
  })

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-[100] ml-12 flex items-start justify-center overflow-y-auto bg-black/45 p-3 backdrop-blur-sm sm:ml-16 sm:p-5 md:ml-64 md:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-exam-dialog-title"
    >
      <div className="my-auto max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white p-5 shadow-2xl dark:bg-[#27272a] sm:p-7">
        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center text-sm text-slate-500 dark:text-slate-300">
            Loading exam details…
          </div>
        ) : isError || !ExamData ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm text-red-600">Could not load this exam’s details.</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              Close
            </button>
          </div>
        ) : (
          <AddExamForm form={form} onClose={onClose} ExamId={ExamId} />
        )}
      </div>
    </div>
  )
}

export default EditExam
