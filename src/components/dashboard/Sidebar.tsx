"use client";

import {
  LayoutDashboard,
  LogOut,
  Map,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
  /** Drawer state on small screens; the sidebar is always visible from lg up. */
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const sidebarItems = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "map", label: "Live map", icon: Map },
];

export function Sidebar({
  activeItem,
  onItemClick,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  // Collapsing only applies to the desktop layout.
  const labelClasses = cn("truncate", isCollapsed && "lg:hidden");

  const itemClasses = (active: boolean) =>
    cn(
      "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
      active
        ? "bg-primary-soft text-primary"
        : "text-muted hover:bg-subtle hover:text-ink",
      isCollapsed && "lg:justify-center lg:px-0"
    );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onMobileClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-line bg-surface transition-[transform,width,visibility] duration-200",
          "lg:visible lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "invisible -translate-x-full",
          isCollapsed && "lg:w-16"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center justify-between border-b border-line px-4",
            isCollapsed && "lg:justify-center lg:px-0"
          )}
        >
          <Logo className={cn(isCollapsed && "lg:[&>span:last-child]:hidden")} />
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMobileClose}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {sidebarItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onItemClick(id);
                onMobileClose();
              }}
              className={itemClasses(activeItem === id)}
              aria-current={activeItem === id ? "page" : undefined}
              title={label}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={labelClasses}>{label}</span>
            </button>
          ))}
        </nav>

        <div className="space-y-1 border-t border-line p-3">
          <button
            type="button"
            onClick={() => {
              onItemClick("logout");
              onMobileClose();
            }}
            className={itemClasses(false)}
            title="Sign out"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className={labelClasses}>Sign out</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(itemClasses(false), "hidden lg:flex")}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-5 w-5 shrink-0" />
            ) : (
              <PanelLeftClose className="h-5 w-5 shrink-0" />
            )}
            <span className={labelClasses}>Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}
