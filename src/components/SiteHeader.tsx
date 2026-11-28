import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const links = [
  { label: "Tools", to: "/#tools" },
  { label: "Pricing", to: "/pricing" },
  { label: "Blog", to: "/blog" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-8 px-6">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {!user && (
            <Link
              to="/login"
              className="hidden rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground sm:block"
            >
              Log in
            </Link>
          )}
          <Link to={user ? "/chat" : "/login"} className="hidden sm:block">
            <Button size="sm" className="h-9 px-4">
              {user ? "Open dashboard" : "Start free"}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </Link>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-6 py-4 md:hidden">
          <div className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setOpen(false)}
                className="border-b border-border/60 py-2.5 text-sm text-muted-foreground last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2">
              <Link to={user ? "/chat" : "/login"} onClick={() => setOpen(false)}>
                <Button className="w-full">{user ? "Open dashboard" : "Start free"}</Button>
              </Link>
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className={cn("py-1 text-center text-[13px] text-muted-foreground")}
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
