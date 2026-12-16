import { createFileRoute, useNavigate, useRouter, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Carrot,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  BarChart3,
  KeyRound,
} from "lucide-react";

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

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Role-Verified Access",
    desc: "Protected by strict admin role verification and Row Level Security.",
  },
  {
    icon: BarChart3,
    title: "Unified Store Operations",
    desc: "Manage products, POS sales, purchases, stock, and customer orders.",
  },
  {
    icon: KeyRound,
    title: "Private Staff Portal",
    desc: "Accounts are provisioned exclusively by authorized administrators.",
  },
];

function AdminLoginPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user && (await checkIsAdmin(data.user.id))) {
        navigate({ to: "/admin" });
      }
    });
  }, [navigate]);

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoading(false);
      setErrorMsg(error.message);
      return toast.error(error.message);
    }

    const userId = data.user?.id;
    const isAdmin = userId ? await checkIsAdmin(userId) : false;
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      const msg = "Access denied: admin privileges required.";
      setErrorMsg(msg);
      return toast.error(msg);
    }

    setLoading(false);
    toast.success("Welcome to Ecovely Admin");
    router.invalidate();
    navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#fafafa]">
      {/* Left Brand & Security Panel (Desktop) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#f53d2d] via-[#ef4730] to-[#ff6b3d] p-12 text-white">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-black/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
            <Carrot className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Ecovely</span>
          <span className="ml-1 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase">
            Admin
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Manage your store with confidence.
            </h1>
            <p className="text-base leading-relaxed text-white/85">
              Sign in to the Ecovely Operations Console to oversee inventory, POS billing, orders, and catalog updates.
            </p>
          </div>

          <div className="space-y-3.5">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <item.icon className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{item.title}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-white/80">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-white/75">
          <span>Ecovely Operations Console</span>
          <span>© {new Date().getFullYear()} Ecovely</span>
        </div>
      </aside>

      {/* Right Sign-in Form Panel */}
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[440px] space-y-6">
          {/* Mobile / Tablet Brand Header */}
          <div className="flex flex-col items-center gap-2 text-center lg:hidden">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#f53d2d] to-[#ff6b3d] text-white shadow-md shadow-[#f53d2d]/25">
              <Carrot className="h-6 w-6" />
            </div>
            <span className="bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] bg-clip-text text-2xl font-bold tracking-tight text-transparent">
              Ecovely Admin
            </span>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-xl shadow-black/[0.03] sm:p-9">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1ee] px-3 py-1 text-xs font-semibold text-[#f53d2d]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Authorized Staff Only
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Sign in to Admin
              </h2>
              <p className="text-sm text-muted-foreground">
                Enter your administrator email and password to continue.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-destructive/25 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={onSignIn} className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="admin-email" className="text-sm font-medium">
                  Admin Email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@ecovely.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-lg bg-[#F7F7F8] pl-10 focus-visible:ring-[#f53d2d]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-pw" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-pw"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-lg bg-[#F7F7F8] pl-10 pr-10 focus-visible:ring-[#f53d2d]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-lg bg-gradient-to-r from-[#f53d2d] to-[#ff6b3d] text-sm font-semibold text-white shadow-md shadow-[#f53d2d]/25 transition hover:brightness-105"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying…
                  </>
                ) : (
                  "Sign in to Admin"
                )}
              </Button>
            </form>
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Ecovely storefront
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
