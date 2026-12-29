import LayoutWrapper from "@/components/Sidebar/ClientWrapper";
import AllAssessmentTypeForm from "./components/AllAssessmentTypeForm";

export default function AssessmentTypeRoute() {
  return (
    <LayoutWrapper title="Assessment Type">
      <AllAssessmentTypeForm />
    </LayoutWrapper>
  );
}
