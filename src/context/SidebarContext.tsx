"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type SidebarContextType = {
  isOpen: boolean;
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 575px)");
    const collapseOnMobile = () => {
      if (mobileViewport.matches) setIsOpen(false);
    };

    collapseOnMobile();
    mobileViewport.addEventListener("change", collapseOnMobile);

    return () => mobileViewport.removeEventListener("change", collapseOnMobile);
  }, []);

  const toggleSidebar = () => setIsOpen((prev) => !prev);

  return (
    <SidebarContext.Provider
      value={{ isOpen, toggleSidebar, searchQuery, setSearchQuery }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
