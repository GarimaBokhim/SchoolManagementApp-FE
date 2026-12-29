/* eslint-disable react-hooks/set-state-in-effect */
import { useGetAllInstitution } from "@/app/SuperAdmin/institutionSetup/Institution/hooks";
import { IInstitution } from "@/app/SuperAdmin/institutionSetup/Institution/types/IInstitution";
import { LocateIcon, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import DashboardGreeting from "@/components/dashboard/DashboardGreeting";
import { useTranslation } from "react-i18next";
import { localizeSchoolText } from "@/components/translate/transliterateNepali";
type Props = {
  institutionId: string;
};
export default function SchoolInfoCard({ institutionId }: Props) {
  const { t, i18n } = useTranslation("dashboard");
  const { data: allInstitution } = useGetAllInstitution();
  const [institutionData, setInstitutionData] = useState<IInstitution>();
  useEffect(() => {
    if (allInstitution && institutionId) {
      const institution = allInstitution.Items.find(
        (i) => i.id === institutionId
      );
      setInstitutionData(institution);
    }
  }, [allInstitution, institutionId]);
  return (
    <div className="dashboard-banner relative grid gap-4 rounded-lg bg-gradient-to-r from-blue-700 to-indigo-700 p-8 text-white shadow-md lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center">
      <div>
        <h2 className="text-2xl font-bold">
          {localizeSchoolText(institutionData?.name, i18n.language)}
          <span className="pl-2 text-xs font-normal">({t("school.established", { year: 2065 })})</span>
        </h2>

        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center">
            <LocateIcon className="mr-3" />
            {localizeSchoolText(institutionData?.address, i18n.language)}
          </div>
          <div className="flex items-center">
            <Mail className="mr-3" />
            {institutionData?.email}
          </div>
          <div className="flex items-center">
            <Phone className="mr-3" />
            {institutionData?.contactNumber}
          </div>
        </div>
      </div>
      <DashboardGreeting className="justify-start border-t border-white/20 pt-4 lg:border-l lg:border-t-0 lg:pt-2 lg:pl-5" />
    </div>
  );
}
