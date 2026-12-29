"use client";

import { useState, useEffect } from "react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { sidebarItems } from "@/components/dashboard/Sidebar";

interface CommandModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (item: string) => void;
}

export function CommandModal({ open, onClose, onNavigate }: CommandModalProps) {
  const [search, setSearch] = useState("");

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[15vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <Command
        label="Go to"
        className="w-full max-w-md overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
      >
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search className="h-4 w-4 shrink-0 text-faint" />
          <Command.Input
            autoFocus
            value={search}
            onValueChange={setSearch}
            placeholder="Go to..."
            className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint"
          />
        </div>
        <Command.List className="max-h-72 overflow-y-auto p-2">
          <Command.Empty className="py-6 text-center text-sm text-faint">
            No results found.
          </Command.Empty>
          {sidebarItems.map(({ id, label, icon: Icon }) => (
            <Command.Item
              key={id}
              value={label}
              onSelect={() => {
                onNavigate(id);
                onClose();
              }}
              className="flex cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink aria-selected:bg-subtle"
            >
              <Icon className="h-4 w-4 text-faint" />
              {label}
            </Command.Item>
          ))}
        </Command.List>
        <div className="flex justify-between border-t border-line px-3 py-2 text-xs text-faint">
          <span>Ctrl K or ⌘K to toggle</span>
          <span>Esc to close</span>
        </div>
      </Command>
    </div>
  );
}
