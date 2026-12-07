import { useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import { signInWithGoogle } from "@/lib/firebase";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";

const Login = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [params] = useSearchParams();
  // Only allow same-site paths, never a full URL, so ?next= can't redirect off-site.
  const nextRaw = params.get("next") || "";
  const next = /^\/(?!\/)[\w\-/?=&#.%]*$/.test(nextRaw) ? nextRaw : "/chat";

  useEffect(() => {
    if (!authLoading && user) {
      navigate(next, { replace: true });
    }
  }, [authLoading, user, navigate, next]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      toast.success("Signed in");
      navigate(next);
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error?.message || "Google sign in failed");
    }
  };

  return (
    <>
      <SEO
        title="Sign in"
        description="Sign in to NayraTools with Google to open your ecommerce tools"
        path="/login"
      />

      <div className="flex min-h-screen flex-col bg-background">
        <header className="flex h-16 items-center justify-between border-b border-border px-6">
          <BrandLogo />
          <Link
            to="/"
            className="flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Back to home
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 py-16">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em]">Sign in to NayraTools</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your tools, saved keywords and invoices stay on this account
            </p>

            <button
              onClick={handleGoogleLogin}
              className="mt-8 flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-input bg-card text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent active:scale-[0.99]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
            </button>

            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-border bg-card p-3.5">
              <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border border-border font-mono text-[9px] text-muted-foreground">
                ?
              </span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Sign in trouble? Write to{""}
                <Link to="/contact" className="text-foreground underline decoration-border underline-offset-2">
                  support
                </Link>{""}
                and we will sort the account out
              </p>
            </div>

            <dl className="mt-8 space-y-2.5 border-t border-border pt-6">
              {[
                ["Free plan", "50 credits a month, browser tools unlimited"],
                ["No card", "Paid plans only raise the monthly limit"],
                ["Your files", "Keywords and invoices stay on your account"],
              ].map(([term, desc]) => (
                <div key={term} className="grid grid-cols-[80px_1fr] gap-3">
                  <dt className="text-xs text-muted-foreground">{term}</dt>
                  <dd className="text-xs leading-relaxed text-foreground/80">{desc}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 text-[11px] leading-relaxed text-muted-foreground">
              By continuing you agree to the{""}
              <Link to="/terms" className="text-foreground/80 underline decoration-border underline-offset-2">
                terms
              </Link>{""}
              and{""}
              <Link to="/privacy-policy" className="text-foreground/80 underline decoration-border underline-offset-2">
                privacy policy
              </Link>
            </p>
          </div>
        </div>

        <footer className="border-t border-border px-6 py-4">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} NayraTools</p>
            <div className="barcode h-4 w-20 text-foreground/20" aria-hidden />
          </div>
        </footer>
      </div>
    </>
  );
};

export default Login;
