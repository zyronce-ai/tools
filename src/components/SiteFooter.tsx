import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/BrandMark";

const columns = [
  {
    title: "Product",
    links: [
      { label: "AI Chatbot", to: "/chat" },
      { label: "Product Keywords", to: "/keywords" },
      { label: "GST Invoice", to: "/invoice" },
      { label: "Pricing", to: "/pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", to: "/about" },
      { label: "Blog", to: "/blog" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & conditions", to: "/terms" },
      { label: "Privacy policy", to: "/privacy-policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-[1240px] px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <BrandLogo />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
              Working tools for Indian marketplace sellers: listings, keywords, images and GST invoices
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-medium text-muted-foreground">{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-foreground/80 transition-colors duration-150 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} NayraTools
          </p>
          <div className="barcode h-4 w-24 text-foreground/20" aria-hidden />
          <p className="font-mono text-xs text-muted-foreground tnum">v4.6.0</p>
        </div>
      </div>
    </footer>
  );
}
