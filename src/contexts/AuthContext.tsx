"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";

export interface StaffMember {
  user_id: string;
  email: string;
  full_name: string | null;
  department: string;
  role: "staff" | "admin";
  active: boolean;
}

interface AuthState {
  user: User | null;
  /** Set only when the database confirms this login is active staff. */
  staff: StaffMember | null;
  department: string | null;
  loading: boolean;
  /** Set when the staff check itself failed, e.g. the server is unreachable. */
  error: string | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [staffCheck, setStaffCheck] = useState<{
    userId: string;
    staff: StaffMember | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setSessionLoaded(true);
      }
    );
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Department and role come from the staff table. Login metadata can be edited
  // by the person who owns the login, so it must not decide access.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) {
      setStaffCheck(null);
      return;
    }
    let cancelled = false;
    supabase
      .from("staff")
      .select("user_id, email, full_name, department, role, active")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setStaffCheck({
          userId,
          staff: data?.active ? (data as StaffMember) : null,
          error: error?.message ?? null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const checked = staffCheck?.userId === userId ? staffCheck : null;
  const staff = checked?.staff ?? null;

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        staff,
        department: staff?.department ?? null,
        loading: !sessionLoaded || (!!userId && !checked),
        error: checked?.error ?? null,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
