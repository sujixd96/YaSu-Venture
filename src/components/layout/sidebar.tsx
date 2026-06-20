"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, FolderKanban, FolderTree, CalendarClock,
  Wallet, Activity, ShieldCheck, Menu, X, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/activity", label: "Activity", icon: Activity },
];
const ADMIN_NAV = [
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/logs", label: "Audit Logs", icon: ShieldCheck },
];


export function Sidebar({ role }: { role: "ADMIN" | "SALES_EXECUTIVE" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

  const Nav = (
    <nav className="flex flex-col gap-1 px-3 py-4">
      <div className="px-3 mb-4 flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">YaSu Venture</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">CRM</div>
        </div>
        {mounted && (
  <button
    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    className="ml-auto rounded-md border p-2 hover:bg-accent"
  >
    {theme === "dark" ? (
      <Sun className="h-4 w-4" />
    ) : (
      <Moon className="h-4 w-4" />
    )}
  </button>
)}
      </div>
      {NAV.map((i) => {
        const active = pathname === i.href || pathname.startsWith(i.href + "/");
        const Icon = i.icon;
        return (
          <Link
            key={i.href}
            href={i.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {i.label}
          </Link>
        );
      })}
      {role === "ADMIN" && (
        <>
          <div className="px-3 mt-6 mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Admin</div>
          {ADMIN_NAV.map((i) => {
            const active = pathname.startsWith(i.href);
            const Icon = i.icon;
            return (
              <Link
                key={i.href}
                href={i.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {i.label}
              </Link>
            );
          })}
        </>
      )}
    </nav>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="md:hidden fixed top-3 left-3 z-40 p-2 rounded-md bg-card border"
      >
        <Menu className="h-5 w-5" />
      </button>
      <aside className="hidden md:block w-60 shrink-0 border-r bg-card/40 min-h-screen">{Nav}</aside>
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="relative w-64 bg-card border-r min-h-screen">
            <button onClick={() => setOpen(false)} className="absolute top-3 right-3 p-2"><X className="h-5 w-5" /></button>
            {Nav}
          </aside>
        </div>
      )}
    </>
  );
}
