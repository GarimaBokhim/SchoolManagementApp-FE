"use client";

import { useState } from "react";
import GeneralSetUpForm from "../components/GeneralSetUpForm";

const tabs = [
  { id: "GeneralSetUp", label: "GeneralSetUp" }
] as const;

type ActiveTab = (typeof tabs)[number]["id"];

export default function GeneralSetUpTabs() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("GeneralSetUp");

  const renderContent = () => {
    if (activeTab === "GeneralSetUp") return <GeneralSetUpForm />;
    return null;
  };

  return (
    <div className="h-full p-4">
      <div className="flex gap-1 rounded-t-xl bg-blue-100 px-4 pt-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 text-sm font-medium transition-all ${isActive
                ? "border-b-2 border-blue-700 font-semibold text-blue-700"
                : "rounded-sm text-blue-600 hover:bg-blue-200"
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div className="min-h-[70vh] overflow-auto rounded-b-lg border border-gray-200 bg-white p-4 transition-all dark:border-gray-700 dark:bg-gray-800 md:p-6">
        {renderContent()}
      </div>
    </div>
  );
}
