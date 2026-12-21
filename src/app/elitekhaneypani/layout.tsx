"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BellDot, ChevronRight, Home, LineChart, LogOut, MoreHorizontal, Search, UsersRound, Wallet, X } from "lucide-react";
import { ReactNode, useContext, useEffect, useState } from "react";
import ThemeToggle from "@/context/Theme/ToggleTheme";
import { AuthContext } from "@/context/auth/AuthContext";
import { InstallPwaButton } from "@/components/Pwa/InstallPwaButton";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { useSidebar } from "@/context/SidebarContext";

export default function EliteKhaneyPaniLayout({ children }: { children: ReactNode }) {
    return (
        <LanguageProvider>
            <EliteKhaneyPaniShell>{children}</EliteKhaneyPaniShell>
        </LanguageProvider>
    );
}

function EliteKhaneyPaniShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { updateUserDetails } = useContext(AuthContext);
    const { t, lang, setLang } = useLanguage();
    const { searchQuery, setSearchQuery } = useSidebar();
    const isAuthRoute = pathname.startsWith("/elitekhaneypani/auth");
    const [checkedAuth, setCheckedAuth] = useState(false);
    const [openNotifications, setOpenNotifications] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const navItems = [
        { href: "/elitekhaneypani", label: t("nav.home"), icon: Home },
        { href: "/elitekhaneypani/customers", label: t("nav.customers"), icon: UsersRound },
        { href: "/elitekhaneypani/finance", label: t("nav.finance"), icon: Wallet },
        { href: "/elitekhaneypani/reports", label: t("nav.reports"), icon: LineChart },
        { href: "/elitekhaneypani/more", label: t("nav.more"), icon: MoreHorizontal },
    ];
    const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
    const searchResults = navItems.filter((item) =>
        item.label.toLocaleLowerCase().includes(normalizedSearch)
    );

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token && !isAuthRoute) {
            router.replace("/elitekhaneypani/auth/login");
            return;
        }
        if (token && isAuthRoute) {
            router.replace("/elitekhaneypani");
            return;
        }
        setCheckedAuth(true);
    }, [isAuthRoute, pathname, router]);

    if (isAuthRoute) {
        return <>{children}</>;
    }

    if (!checkedAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#1f2023]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#035BBA] border-t-transparent" />
            </div>
        );
    }

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userDetails");
        updateUserDetails(null);
        router.replace("/elitekhaneypani/auth/login");
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#1f2023] flex flex-col">
            <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-[#1f2023]/90 backdrop-blur px-4 py-3">
                <Link href="/elitekhaneypani" className="flex items-center gap-2">
                    <Image src="/assets/logo.png" alt="EliteKhaneyPani" width={32} height={32} className="rounded" />
                    <div className="flex flex-col">
                        <span className="m-0 text-[10px] font-medium leading-none text-gray-500 dark:text-gray-400">
                            Developed by:
                        </span>
                        <span className="m-0 font-semibold leading-none text-gray-900 dark:text-white">EliteSpaceNepal</span>
                    </div>
                </Link>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label={t("nav.search")}
                        aria-expanded={searchOpen}
                        onClick={() => {
                            setSearchOpen((open) => !open);
                            setSearchQuery("");
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-[#d5d5d52d]"
                    >
                        <Search size={18} />
                    </button>
                    <div className="flex items-center rounded-full border border-gray-200 dark:border-gray-700 p-0.5 text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => setLang("en")}
                            className={`rounded-full px-2 py-1 transition-colors ${lang === "en" ? "bg-[#035BBA] text-white" : "text-gray-500 dark:text-gray-400"
                                }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLang("np")}
                            className={`rounded-full px-2 py-1 transition-colors ${lang === "np" ? "bg-[#035BBA] text-white" : "text-gray-500 dark:text-gray-400"
                                }`}
                        >
                            नेपाली
                        </button>
                    </div>
                    <div className="relative">
                        <button
                            type="button"
                            aria-label={t("header.notifications")}
                            aria-expanded={openNotifications}
                            onClick={() => setOpenNotifications((open) => !open)}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-[#d5d5d52d]"
                        >
                            <BellDot size={20} />
                        </button>
                        {openNotifications && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-lg border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-[#1f2023]">
                                <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {t("header.notifications")}
                                </h2>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    {t("header.noNotifications")}
                                </p>
                            </div>
                        )}
                    </div>
                    <ThemeToggle />
                    <button
                        type="button"
                        aria-label="Logout"
                        onClick={handleLogout}
                        className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            {searchOpen && (
                <div className="fixed inset-x-4 top-16 z-50 mx-auto max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-[#1f2023]">
                    <div className="relative p-3">
                        <Search size={16} className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                        <input
                            autoFocus
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") {
                                    setSearchOpen(false);
                                    setSearchQuery("");
                                }
                                if (event.key === "Enter" && searchResults[0]) {
                                    router.push(searchResults[0].href);
                                    setSearchOpen(false);
                                    setSearchQuery("");
                                }
                            }}
                            placeholder={t("nav.search")}
                            aria-label={t("nav.search")}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-sm text-gray-800 outline-none placeholder:text-gray-500 focus:border-[#035BBA] focus:ring-1 focus:ring-[#035BBA] dark:border-gray-600 dark:bg-[#353535] dark:text-white"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                            }}
                            aria-label={t("header.closeSearch")}
                            className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 dark:hover:text-white"
                        >
                            <X size={15} />
                        </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto px-2 pb-2">
                        {searchResults.length ? searchResults.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => {
                                        setSearchOpen(false);
                                        setSearchQuery("");
                                    }}
                                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700"
                                >
                                    <span className="flex items-center gap-3">
                                        <Icon size={18} aria-hidden="true" />
                                        {item.label}
                                    </span>
                                    <ChevronRight size={16} aria-hidden="true" />
                                </Link>
                            );
                        }) : (
                            <p className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                                {t("nav.noSearchResults")}
                            </p>
                        )}
                    </div>
                </div>
            )}

            <main className="flex-1">{children}</main>

            <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2023]">
                {navItems.map((item) => {
                    const isActive = item.href === "/elitekhaneypani" ? pathname === item.href : pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors ${isActive ? "text-[#035BBA]" : "text-gray-500 dark:text-gray-400"
                                }`}
                        >
                            <Icon size={20} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <InstallPwaButton />
        </div>
    );
}

