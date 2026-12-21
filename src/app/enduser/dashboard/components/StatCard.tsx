import {
  GraduationCap,
  Users,
  BookOpen,
  Trophy,
  Calendar,
  DollarSign,
  Activity,
  Award,
  Clock,
  TrendingUp,
} from "lucide-react";
import { JSX } from "react";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/components/translate/locale";

type ICard = {
  cardHead: string;
  cardStats: string | number;
  cardIcon?: JSX.Element;
  cardStyle?: string;
  cardStatUnit?: string;
  cardType?:
  | "student"
  | "teacher"
  | "course"
  | "award"
  | "event"
  | "revenue"
  | "attendance"
  | "achievement"
  | "schedule"
  | "progress";
};

type Props = {
  cards: ICard[];
};

// Function to get appropriate icon based on card type
const getCardIcon = (type?: string, customIcon?: JSX.Element) => {
  if (customIcon) return customIcon;

  switch (type) {
    case "student":
      return <Users className="text-green-400 text-4xl" />;

    case "teacher":
      return <Users className="text-green-400 text-4xl" />;

    case "course":
      return <BookOpen className="text-green-400 text-4xl" />;

    case "award":
      return <Award className="text-green-400 text-4xl" />;

    case "event":
      return <Calendar className="text-green-400 text-4xl" />;

    case "revenue":
      return <DollarSign className="text-green-400 text-4xl" />;

    case "attendance":
      return <Activity className="text-green-400 text-4xl" />;

    case "achievement":
      return <Trophy className="text-green-400 text-4xl" />;

    case "schedule":
      return <Clock className="text-green-400 text-4xl" />;

    case "progress":
      return <TrendingUp className="text-green-400 text-4xl" />;

    default:
      return <GraduationCap className="text-green-400 text-4xl" />;
  }
};

// Function to format numbers without K/M
const formatNumber = (value: string | number, locale: string): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;

  if (isNaN(num)) return String(value);

  return num.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

export default function StatCard({ cards }: Props) {
  const { i18n } = useTranslation("dashboard");
  const locale = getIntlLocale(i18n.language);
  const accents = [
    { border: "border-t-blue-500", icon: "bg-blue-50 dark:bg-blue-400/10" },
    { border: "border-t-emerald-500", icon: "bg-emerald-50 dark:bg-emerald-400/10" },
    { border: "border-t-rose-500", icon: "bg-rose-50 dark:bg-rose-400/10" },
    { border: "border-t-violet-500", icon: "bg-violet-50 dark:bg-violet-400/10" },
    { border: "border-t-amber-500", icon: "bg-amber-50 dark:bg-amber-400/10" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`flex min-w-0 items-center justify-between gap-4 rounded-xl border border-t-2 border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${accents[index % accents.length].border}`}
          >
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card?.cardHead || "Total Student"}
              </div>
              <div className="mt-2 break-words text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {card?.cardStatUnit && (
                  <span className="mr-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {card.cardStatUnit}
                  </span>
                )}

                {formatNumber(card?.cardStats || "2330", locale)}
              </div>
            </div>
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${accents[index % accents.length].icon}`}>
              {getCardIcon(card?.cardType, card?.cardIcon)}
            </div>
          </div>
        ))}
    </div>
  );
}