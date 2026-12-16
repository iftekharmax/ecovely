import { createFileRoute, useNavigate, useRouter, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/skyadmin")({
  head: () => ({ meta: [{ title: "Admin Sign in — Ecovely" }] }),
  component: AdminLoginPage,
});

async function checkIsAdmin(userId: string): Promise<boolean> {
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  return (roles ?? []).some((r: { role: string }) => r.role === "admin");
}

function AdminLoginPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user && (await checkIsAdmin(data.user.id))) {
        navigate({ to: "/admin" });
      }
    });
  }, [navigate]);

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoading(false);
      return toast.error(error.message);
    }

    const userId = data.user?.id;
    const isAdmin = userId ? await checkIsAdmin(userId) : false;
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      return toast.error("Access denied: admin privileges required.");
    }

    setLoading(false);
    toast.success("Welcome to Ecovely Admin");
    router.invalidate();
    navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#fff1ee] to-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] text-white shadow-sm shadow-[#f53d2d]/25">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Ecovely Admin</h1>
          <p className="text-sm text-muted-foreground">Authorized staff sign in only</p>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <form onSubmit={onSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-pw">Password</Label>
              <Input
                id="admin-pw"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] text-white hover:brightness-105"
              disabled={loading}
            >
              {loading ? "Verifying…" : "Sign in to Admin"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground hover:underline">
            Back to storefront
          </Link>
        </p>
      </div>
    </div>
  );
}
