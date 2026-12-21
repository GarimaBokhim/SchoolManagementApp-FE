import Dashboard from "./components/dashboard";
import CrmLayoutWrapper from "../layout/crmLayoutWrapper";

export default function DashboardPageForcrm() {
  return (
    <CrmLayoutWrapper title="Dashboard" showLanguageToggle
    >
      <Dashboard />
    </CrmLayoutWrapper>
  );
}