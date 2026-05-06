import { Link } from "@tanstack/react-router";
import { Languages, Home, History, Settings, Sparkles, CreditCard } from "lucide-react";

const nav = [
  { icon: Home, label: "Dashboard", to: "/", active: true },
  { icon: History, label: "Projects", to: "/" },
  { icon: Sparkles, label: "Voices", to: "/" },
  { icon: CreditCard, label: "Billing", to: "/" },
  { icon: Settings, label: "Settings", to: "/" },
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-sidebar-border bg-sidebar/80 backdrop-blur-xl">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="relative">
          <div className="absolute inset-0 gradient-primary blur-md opacity-60 animate-glow-pulse" />
          <div className="relative w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
            <Languages className="w-5 h-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
        </div>
        <div>
          <div className="font-display font-bold text-lg leading-none">Dubly</div>
          <div className="text-[10px] text-muted-foreground tracking-widest uppercase mt-0.5">AI Video Dubbing</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              item.active
                ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 m-3 rounded-2xl glass">
        <div className="text-xs text-muted-foreground mb-2">Free plan</div>
        <div className="text-sm font-medium mb-3">3 of 10 minutes used</div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div className="h-full w-[30%] gradient-primary rounded-full" />
        </div>
        <button className="mt-4 w-full text-xs font-semibold py-2 rounded-lg gradient-primary text-primary-foreground hover:opacity-90 transition">
          Upgrade Plan
        </button>
      </div>
    </aside>
  );
}
