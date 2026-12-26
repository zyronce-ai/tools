import { useEffect, useState } from "react";
import { MessageCircle, History, Tags, SearchCheck, ClipboardCheck, Search, ShieldAlert, Image, Palette, Eraser, ZoomIn, FileImage, Upload, FileText, Calculator, QrCode, Rocket, Volume2, ImageDown, ChevronDown, Crown, Scissors, Package, Printer, PanelLeftClose, PanelLeftOpen, Camera } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { PricingModal } from "@/components/PricingModal";
import { usePlan } from "@/hooks/usePlan";
import { PLANS } from "@/lib/plans";
import { BrandMark } from "@/components/BrandMark";

type ToolGroup = {
  label: string;
  items: { title: string; url: string; icon: React.ElementType; pro?: boolean }[];
};

const toolGroups: ToolGroup[] = [
  {
    label: "Assistant",
    items: [{ title: "AI Chatbot", url: "/chat", icon: MessageCircle }],
  },
  {
    label: "Listings",
    items: [
      { title: "Amazon Listing Generator", url: "/amazon-listing-generator", icon: Package },
      { title: "Product Keywords", url: "/keywords", icon: Tags },
      { title: "Listing Scorer", url: "/listing-scorer", icon: ClipboardCheck },
      { title: "Product SEO", url: "/product-seo", icon: SearchCheck, pro: true },
      { title: "Competitor Analysis", url: "/competitor", icon: Search, pro: true },
      { title: "Fake Review Detector", url: "/fake-review-detector", icon: ShieldAlert, pro: true },
    ],
  },
  {
    label: "Images",
    items: [
      { title: "Banner Maker", url: "/banner", icon: Image },
      { title: "Logo Maker", url: "/logo-maker", icon: Palette },
      { title: "AI Model Photoshoot", url: "/ai-model-photoshoot", icon: Camera },
      { title: "BG Remover", url: "/bg-remover", icon: Eraser },
      { title: "Image Upscaler", url: "/image-upscaler", icon: ZoomIn },
      { title: "Image Compressor", url: "/image-compressor", icon: FileImage },
      { title: "Image to URL", url: "/image-to-url", icon: Upload },
      { title: "Image Extractor", url: "/images", icon: ImageDown },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "GST Invoice", url: "/invoice", icon: FileText },
      { title: "Pricing Calculator", url: "/pricing-calculator", icon: Calculator },
      { title: "Barcode/QR", url: "/barcode-generator", icon: QrCode },
    ],
  },
  {
    label: "More",
    items: [
      { title: "Startup Guide", url: "/startup-guide", icon: Rocket },
      { title: "Text to Speech", url: "/text-to-speech", icon: Volume2 },
      { title: "Label Cropper", url: "/label-cropper", icon: Scissors },
      { title: "FBA Generator", url: "/fba-generator", icon: Printer },
      { title: "History", url: "/history", icon: History },
    ],
  },
];

function groupForPath(pathname: string): string | null {
  const group = toolGroups.find((g) => g.items.some((item) => pathname.startsWith(item.url)));
  return group?.label ?? null;
}

interface AppSidebarProps {
  /** Mobile drawer should always show labels; desktop rail stays collapsed by default. */
  forceExpanded?: boolean;
}

export function AppSidebar({ forceExpanded = false }: AppSidebarProps) {
  const { user } = useAuth();
  const location = useLocation();
  const isChat = location.pathname === "/chat";
  const [collapsed, setCollapsed] = useState(!forceExpanded && !isChat);
  const [openGroups, setOpenGroups] = useState<string[]>(() => {
    if (isChat) return ["Assistant"];
    const active = groupForPath(location.pathname);
    return active ? [active] : [];
  });
  const [pricingOpen, setPricingOpen] = useState(false);

  // Chat aside apne aap expanded, baaki tools default collapsed.
  // User ne manually toggle kiya ho to bhi route change par wahi rule dobara lagta hai.
  useEffect(() => {
    if (forceExpanded) return;
    setCollapsed(!isChat);
    setOpenGroups(isChat ? ["Assistant"] : [groupForPath(location.pathname)].filter(Boolean) as string[]);
  }, [location.pathname, isChat, forceExpanded]);

  const isExpanded = forceExpanded || !collapsed;

  const isActive = (url: string) => {
    if (url === "/chat") return location.pathname === "/chat";
    return location.pathname.startsWith(url);
  };

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";
  const avatarUrl = user?.avatarUrl;
  const initials = displayName.slice(0, 2).toUpperCase();
  const { account } = usePlan();
  const plan = PLANS[account?.plan ?? "free"].name;
  const credits = account?.credits;
  const isTop = account?.plan === "business";

  return (
    <div
      className={cn(
        "flex h-full flex-col bg-sidebar transition-[width] duration-300 ease-standard",
        isExpanded ? "w-[248px]" : "w-[68px]",
      )}
    >
      <div className="flex h-14 flex-shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
        <BrandMark size="sm" />
        {isExpanded && (
          <span className="flex-1 font-heading text-[15px] font-semibold tracking-tight text-sidebar-foreground">
            NayraTools
          </span>
        )}
        {isExpanded && (
          <button
            onClick={() => setCollapsed(true)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-foreground"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {!isExpanded && !forceExpanded && (
        <button
          onClick={() => {
            setCollapsed(false);
            const active = groupForPath(location.pathname);
            if (active) setOpenGroups((prev) => (prev.includes(active) ? prev : [...prev, active]));
          }}
          className="mx-auto mt-2 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-foreground"
          aria-label="Expand sidebar"
        >
          <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
        </button>
      )}

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3">
        {toolGroups.map((group, gi) => {
          const groupOpen = openGroups.includes(group.label);
          return (
            <div key={group.label} className={cn(gi > 0 && "mt-4")}>
              {isExpanded && (
                <button
                  onClick={() => toggleGroup(group.label)}
                  className="flex w-full items-center gap-1.5 rounded-md px-2 pb-2 pt-1 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {group.label}
                  <ChevronDown
                    className={cn("ml-auto h-3 w-3 transition-transform duration-200", groupOpen && "rotate-180")}
                    strokeWidth={1.5}
                  />
                </button>
              )}
              {groupOpen &&
                group.items.map((item) => {
                  const active = isActive(item.url);
                  return (
                    <NavLink
                      key={item.url}
                      to={item.url}
                      className={cn(
                        "group relative flex h-9 items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors duration-150",
                        !isExpanded && "justify-center px-0",
                        active
                          ? "bg-sidebar-accent font-medium text-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                      )}
                    >
                      {active && (
                        <span className="barcode absolute inset-y-2 left-0 w-[3px] rounded-full text-primary" />
                      )}
                      <item.icon
                        className={cn("h-4 w-4 flex-shrink-0", active ? "text-foreground" : "text-muted-foreground")}
                        strokeWidth={1.5}
                      />
                      {isExpanded && (
                        <>
                          <span className="flex-1 truncate">{item.title}</span>
                          {item.pro && (
                            <span className="rounded border border-border px-1 py-px font-mono text-[10px] text-muted-foreground">
                              Pro
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
            </div>
          );
        })}
      </nav>


      <div className="border-t border-sidebar-border p-3">
        {isExpanded ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-8 w-8 flex-shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-medium text-secondary-foreground">
                  {initials}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-sidebar-foreground">{displayName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {plan} plan{credits ? ` � ${credits.remaining}/${credits.limit} credits` : ""}
                </p>
              </div>
            </div>
            {credits && (
              <div className="h-1 overflow-hidden rounded-full bg-secondary" aria-label="Credits left">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (credits.remaining / Math.max(1, credits.limit)) * 100)}%` }} />
              </div>
            )}
            <button
              onClick={() => setPricingOpen(true)}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-primary text-xs font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
            >
              <Crown className="h-3.5 w-3.5" strokeWidth={1.5} />
              {isTop ? "Plans & billing" : account?.plan === "pro" ? "Upgrade to Business" : "Upgrade plan"}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setPricingOpen(true)}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
            aria-label="Upgrade to Pro"
          >
            <Crown className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>
      <PricingModal open={pricingOpen} onClose={() => setPricingOpen(false)} />
    </div>
  );
}

