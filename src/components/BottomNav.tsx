import { Wheat, ScanLine, Droplets, FlaskConical, ShoppingBag, Bot, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  language: string;
}

const translations = {
  fr: { home: "Accueil", diagnostic: "Scan", irrigation: "Eau", fertilizer: "Engrais", shop: "Boutique", agribot: "AgriBot", community: "Communauté" },
  en: { home: "Home", diagnostic: "Scan", irrigation: "Water", fertilizer: "Fertilizer", shop: "Shop", agribot: "AgriBot", community: "Community" },
  wo: { home: "Kër", diagnostic: "Xët", irrigation: "Ndox", fertilizer: "Loxo", shop: "Boutique", agribot: "AgriBot", community: "Mbooloo" },
  ff: { home: "Galle", diagnostic: "Yiytude", irrigation: "Ndiyam", fertilizer: "Toɓɓere", shop: "Boutique", agribot: "AgriBot", community: "Renndo" },
};

const tabColors: Record<string, string> = {
  home:       "from-green-600 to-green-500",
  diagnostic: "from-emerald-600 to-teal-500",
  irrigation: "from-blue-600 to-sky-500",
  fertilizer: "from-yellow-600 to-amber-500",
  shop:       "from-orange-600 to-amber-500",
  agribot:    "from-purple-600 to-violet-500",
  community:  "from-rose-600 to-pink-500",
};

export function BottomNav({ activeTab, onTabChange, language }: BottomNavProps) {
  const t = translations[language as keyof typeof translations] || translations.fr;

  const tabs = [
    { id: 'home',       icon: Wheat,       label: t.home },
    { id: 'diagnostic', icon: ScanLine,    label: t.diagnostic },
    { id: 'irrigation', icon: Droplets,    label: t.irrigation },
    { id: 'fertilizer', icon: FlaskConical,label: t.fertilizer },
    { id: 'shop',       icon: ShoppingBag, label: t.shop },
    { id: 'agribot',    icon: Bot,         label: t.agribot },
    { id: 'community',  icon: Users,       label: t.community },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      {/* Glass bar */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl border-t border-white/40 dark:border-white/10 shadow-[0_-8px_32px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-7 px-1 pt-2 pb-safe pb-5" style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const gradient = tabColors[tab.id] || "from-primary to-primary";

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-1 px-0.5 transition-all duration-300 rounded-xl relative",
                  isActive ? "scale-105" : "opacity-60 hover:opacity-90 hover:scale-105 active:scale-95"
                )}
              >
                {/* Active indicator dot */}
                {isActive && (
                  <span className={cn(
                    "absolute -top-1.5 left-1/2 -translate-x-1/2 w-5 h-1 rounded-full bg-gradient-to-r",
                    gradient
                  )} />
                )}

                {/* Icon container */}
                <div className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-300",
                  isActive
                    ? `bg-gradient-to-br ${gradient} shadow-lg shadow-green-500/20 text-white`
                    : "text-muted-foreground"
                )}>
                  <Icon className={cn("transition-all duration-300", isActive ? "h-5 w-5 stroke-[2.5]" : "h-5 w-5")} />
                </div>

                {/* Label */}
                <span className={cn(
                  "text-[9px] font-semibold leading-none tracking-tight transition-all duration-300",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
