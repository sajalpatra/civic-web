"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  type: "success" | "error" | "warning" | "info";
  duration?: number;
}

interface ToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastComponent({ toast, onRemove }: ToastProps) {
  useEffect(() => {
    const duration = toast.duration || 5000;
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const Icon = icons[toast.type];

  const iconTones = {
    success: "text-success",
    error: "text-danger",
    warning: "text-warning",
    info: "text-info",
  };

  return (
    <motion.div
      role={toast.type === "error" ? "alert" : "status"}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-ink shadow-lg"
    >
      <Icon
        className={cn("mt-0.5 h-5 w-5 shrink-0", iconTones[toast.type])}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{toast.title}</p>
        {toast.description && (
          <p className="mt-1 text-sm text-muted">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        aria-label="Dismiss"
        className="shrink-0 rounded-md p-1 text-faint hover:bg-subtle hover:text-ink"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Expose addToast globally
  useEffect(() => {
    (window as any).addToast = addToast;
    return () => {
      delete (window as any).addToast;
    };
  }, []);

  return (
    <>
      {children}

      {/* Toast Container */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] w-[calc(100%-2rem)] max-w-sm space-y-2">
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastComponent
              key={toast.id}
              toast={toast}
              onRemove={removeToast}
            />
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

// Utility function to show toasts
export const toast = {
  success: (title: string, description?: string) => {
    if (typeof window !== "undefined" && (window as any).addToast) {
      (window as any).addToast({ type: "success", title, description });
    }
  },
  error: (title: string, description?: string) => {
    if (typeof window !== "undefined" && (window as any).addToast) {
      (window as any).addToast({ type: "error", title, description });
    }
  },
  warning: (title: string, description?: string) => {
    if (typeof window !== "undefined" && (window as any).addToast) {
      (window as any).addToast({ type: "warning", title, description });
    }
  },
  info: (title: string, description?: string) => {
    if (typeof window !== "undefined" && (window as any).addToast) {
      (window as any).addToast({ type: "info", title, description });
    }
  },
};
