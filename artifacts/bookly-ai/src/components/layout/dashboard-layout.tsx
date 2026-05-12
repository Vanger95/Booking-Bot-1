import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import {
  LayoutDashboard,
  Scissors,
  Clock,
  CalendarCheck,
  Settings,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMyBusiness } from "@workspace/api-client-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/services", label: "Services", icon: Scissors },
  { href: "/dashboard/availability", label: "Availability", icon: Clock },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function NavItem({
  href,
  label,
  icon: Icon,
  current,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  current: boolean;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick}>
      <span
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer",
          current
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground hover:bg-muted",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {label}
      </span>
    </Link>
  );
}

function UserMenu() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        data-testid="user-menu-trigger"
      >
        <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
          {user?.firstName?.[0] ?? user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ?? "U"}
        </div>
        <span className="flex-1 text-left truncate max-w-[120px]">
          {user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress ?? "Account"}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 mb-1 w-52 bg-white rounded-lg border border-border shadow-lg py-1 z-20">
            <div className="px-3 py-2 border-b border-border mb-1">
              <p className="text-xs text-muted-foreground truncate">
                {user?.emailAddresses?.[0]?.emailAddress}
              </p>
            </div>
            <button
              onClick={() => { setOpen(false); signOut(); }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted w-full transition-colors"
              data-testid="sign-out-btn"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: business } = useGetMyBusiness();

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border">
        <Link href="/">
          <span className="flex items-center gap-2 cursor-pointer">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
          </span>
        </Link>
        {business && (
          <p className="text-xs text-muted-foreground mt-2 truncate">{business.name}</p>
        )}
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {nav.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            current={location === item.href}
            onClick={() => setMobileOpen(false)}
          />
        ))}
        {business && (
          <a
            href={`${basePath}/book/${business.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mt-2"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            Booking page
          </a>
        )}
      </nav>
      <div className="p-3 border-t border-border">
        <UserMenu />
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] flex bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-white border-r border-border">
        {sidebar}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-white z-40 lg:hidden flex flex-col shadow-xl">
            {sidebar}
          </aside>
        </>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center gap-3 px-4 h-14 bg-white border-b border-border">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            data-testid="mobile-menu-btn"
          >
            <Menu className="h-5 w-5" />
          </button>
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-6" />
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
