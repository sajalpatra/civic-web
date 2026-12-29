"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser, User as UserType } from "@/lib/dashboardService";
import { cn } from "@/lib/utils";
import DarkModeToggle from "@/components/DarkModeToggle";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
  onSearch?: (query: string) => void;
  onLogout?: () => void;
  onMenuClick?: () => void;
}

export function DashboardHeader({
  title,
  subtitle,
  className,
  onSearch,
  onLogout,
  onMenuClick,
}: DashboardHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    }

    fetchCurrentUser();
  }, []);

  // Close user menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") onSearch?.(searchQuery.trim());
  };

  const name =
    currentUser?.full_name || currentUser?.email?.split("@")[0] || "User";
  const role = currentUser?.role || currentUser?.department || "Staff";

  const avatar = currentUser?.avatar_url ? (
    <img
      src={currentUser.avatar_url}
      alt=""
      className="h-8 w-8 rounded-full object-cover"
    />
  ) : (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
      {name.charAt(0).toUpperCase()}
    </span>
  );

  return (
    <header
      className={cn(
        "z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold leading-tight text-ink">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-sm text-faint sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            placeholder="Search reports..."
            aria-label="Search reports"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              // Emptying the box goes back to the recent reports
              if (!e.target.value) onSearch?.("");
            }}
            onKeyDown={handleKeyPress}
            className="h-9 w-64 rounded-lg border border-line-strong bg-surface pl-9 pr-9 text-sm text-ink placeholder:text-faint"
          />
        </div>

        <DarkModeToggle />

        <div className="relative" ref={userMenuRef}>
          <Button
            variant="ghost"
            className="px-2"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-expanded={userMenuOpen}
            aria-label="Account menu"
          >
            {avatar}
            <span className="hidden max-w-36 truncate text-ink lg:block">
              {name}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-faint transition-transform",
                userMenuOpen && "rotate-180"
              )}
            />
          </Button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-surface shadow-lg">
              <div className="border-b border-line p-4">
                <p className="truncate text-sm font-medium text-ink">{name}</p>
                <p className="truncate text-xs text-faint">
                  {currentUser?.email || "No email"}
                </p>
                <p className="mt-1 text-xs capitalize text-muted">{role}</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onLogout?.();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger-soft"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
