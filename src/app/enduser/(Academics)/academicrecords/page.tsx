import LayoutWrapper from "@/components/Sidebar/ClientWrapper";
import AcademicRecordsTabs from "./components/AcademicRecordsTabs";

export default function AcademicRecordsPage() {
  return (
    <LayoutWrapper title="Academic Records">
      <AcademicRecordsTabs />
    </LayoutWrapper>
  );
}