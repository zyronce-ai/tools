import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { guideCatalog } from "@/lib/guide-catalog";

const GuidesIndex = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Seller guides"
        description="Short guides for Indian marketplace sellers: keyword formats, listing scores, GST invoices, image sizes and pricing checks."
        path="/guides"
      />
      <SiteHeader />

      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1240px] px-6 py-14 md:py-20">
            <p className="font-mono text-[11px] text-muted-foreground">Guides · NayraTools</p>
            <h1 className="mt-3 max-w-2xl text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-foreground md:text-[40px]">
              Answers for Indian marketplace sellers
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              Each guide answers one question and ends with a tool that does the work
            </p>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-[1240px] px-6 py-10 md:py-14">
            <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {guideCatalog.map((guide) => (
                <Link
                  key={guide.slug}
                  to={`/guides/${guide.slug}`}
                  className="group flex flex-col border-b border-border/70 py-4 transition-colors duration-150 hover:border-foreground/30"
                >
                  <span className="font-mono text-[10px] text-muted-foreground">{guide.keyword}</span>
                  <p className="mt-1.5 text-[14px] font-medium leading-snug text-foreground group-hover:text-primary">
                    {guide.title}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                    {guide.answer}
                  </p>
                  <ArrowRight className="mt-2 h-3.5 w-3.5 text-muted-foreground/50 transition-colors duration-150 group-hover:text-primary" strokeWidth={1.5} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default GuidesIndex;
