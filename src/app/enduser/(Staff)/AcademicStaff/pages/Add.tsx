"use client";
import { useForm } from "react-hook-form";
import { IAcademicTeam } from "../types/IAcademicTeam";
import AddAcademicTeamForm from "../components/AddAcademicTeam";
import { useGetAcademicTeamById } from "../hooks";
import { useEffect } from "react";

interface Props {
  visible: boolean;
  onClose?: () => void;
  academicTeamId?: string;
}
const AddAcademicTeam = ({ visible, onClose, academicTeamId }: Props) => {
  const { data } = useGetAcademicTeamById(academicTeamId ?? '');
  const form = useForm<IAcademicTeam>({
    defaultValues: {
      id: "",
      email: "",
      username: "",
      password: "",
      fullName: "",
      address: "",
      provinceId: 0,
      // teacherImg: ,
      districtId: 0,
      vdcid: 0,
      municipalityId: 0,
      wardNumber: 0,
      gender: 0,
      rolesId: [],
    },

    // resolver: yupResolver(AcademicTeamValidator),
  });
  useEffect(() => {
    if (data && academicTeamId) {
      // Never preload a stored/returned password into the editable form.
      // The password field stays empty unless the user enters a replacement.
      form.reset({ ...data, password: '', teacherImg: data.teacherImg });
    }
  }, [data, academicTeamId, form]);
  const handleOnClose = () => {
    if (onClose) onClose();
  };
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start md:items-center justify-center 
             bg-black/40 backdrop-blur-sm ml-12 md:ml-64 sm:ml-16 xs:ml-0"
    >
      <div
        className="bg-[#FBFBFB] dark:bg-[#27272a] 
               w-full max-w-[95vw] md:max-w-[85vw] lg:max-w-[75vw] xl:max-w-[70vw]
               max-h-[95vh] md:max-h-[92vh] h-full 
               rounded-lg overflow-auto p-6 md:p-8 shadow-lg"
      >
        <button className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl"></button>
        <AddAcademicTeamForm form={form} onClose={handleOnClose} academicTeamId={academicTeamId} />
      </div>
    </div>
  );
};
export default AddAcademicTeam;
