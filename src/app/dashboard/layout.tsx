"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

// Only confirmed staff see the dashboard. The database enforces the same rule,
// so this is for a clear experience rather than the actual protection.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, staff, loading, error, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (staff) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      {loading || !user ? (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Checking your access...
        </p>
      ) : (
        <Card className="w-full max-w-md p-8 text-center">
          <h1 className="mb-2 text-xl font-semibold text-ink">
            {error ? "Could not check your access" : "No staff access"}
          </h1>
          <p className="mb-6 text-sm text-muted">
            {error
              ? "The server did not respond as expected. Please try again in a moment."
              : `${user.email} is not registered as staff. Ask your administrator to add you.`}
          </p>
          <div className="flex justify-center gap-3">
            {error && (
              <Button onClick={() => window.location.reload()}>Try again</Button>
            )}
            <Button
              variant="outline"
              onClick={() => signOut().catch(console.error)}
            >
              Sign out
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
