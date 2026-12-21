import LayoutWrapper from "@/components/Sidebar/ClientWrapper";
import Dashboard from "./page/Dashboard";

export default function DashboardPageEndUser() {
  return (
    <LayoutWrapper title="Dashboard" showLanguageToggle>
      <Dashboard />
    </LayoutWrapper>
  );
}
