import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { FAQSchema } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { getToolBySlug, toolCatalog } from "@/lib/tool-catalog";
import { guideCatalog } from "@/lib/guide-catalog";
import NotFound from "./NotFound";

/** Public, crawlable tool description. The real tool is behind login; this
 *  page gives search engines and AI systems a quotable answer for each tool. */
const ToolPreviewPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const tool = getToolBySlug(slug);

  if (!tool) return <NotFound />;

  const related = toolCatalog.filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);
  const guides = guideCatalog.filter((g) => g.toolSlug === tool.slug).slice(0, 4);
  const facts = [
    ["What you get", tool.output],
    ["Who it is for", tool.audience],
    ["Marketplaces", tool.marketplace],
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${tool.name} — Free Ecommerce Tool`}
        description={tool.answer}
        path={`/tools/${tool.slug}`}
      />
      <FAQSchema questions={tool.faqs.map((f) => ({ question: f.q, answer: f.a }))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: tool.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            url: `https://tool.nayratrendz.in/tools/${tool.slug}`,
            description: tool.answer,
            publisher: { "@type": "Organization", "@id": "https://tool.nayratrendz.in/#organization" },
          }),
        }}
      />

      <SiteHeader />

      <main>
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-6 py-14 md:grid-cols-[1.3fr_0.7fr] md:gap-16 md:py-20">
            <div>
              <p className="font-mono text-xs text-muted-foreground">{tool.category} · NayraTools</p>
              <h1 className="mt-4 text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-[42px]">
                {tool.name}
              </h1>
              <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-foreground/90">{tool.answer}</p>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{tool.detail}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={tool.appPath}>
                  <Button size="lg" className="gap-2">
                    Open the tool
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </Link>
                <Link
                  to="/login"
                  className="flex h-11 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  Sign in free
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card">
              <div className="border-b border-border px-5 py-3.5 text-xs font-medium text-muted-foreground">
                At a glance
              </div>
              <dl className="divide-y divide-border/70 px-5">
                {facts.map(([term, desc]) => (
                  <div key={term} className="py-4">
                    <dt className="text-xs text-muted-foreground">{term}</dt>
                    <dd className="mt-1 text-[13px] leading-relaxed text-foreground/85">{desc}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-border bg-secondary/40 px-5 py-3 font-mono text-[11px] text-muted-foreground">
                Free plan available · No card
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-6 py-14 md:grid-cols-[0.8fr_1.6fr] md:gap-16">
            <div>
              <h2 className="text-[26px] font-medium leading-tight tracking-[-0.01em] text-foreground">
                Common questions
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Short answers, same facts as the tool itself
              </p>
            </div>
            <div className="border-t border-border">
              {tool.faqs.map((faq) => (
                <div key={faq.q} className="border-b border-border py-4">
                  <h3 className="text-sm font-medium text-foreground">{faq.q}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="border-b border-border">
            <div className="mx-auto max-w-[1240px] px-6 py-14">
              <h2 className="border-b border-border pb-3 text-xs font-medium text-muted-foreground">
                More {tool.category.toLowerCase()} tools
              </h2>
              <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/tools/${item.slug}`}
                    className="group flex items-start justify-between gap-4 border-b border-border/70 py-4"
                  >
                    <span className="text-[13px] font-medium text-foreground group-hover:text-primary">
                      {item.name}
                    </span>
                    <ArrowRight
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50 group-hover:text-primary"
                      strokeWidth={1.5}
                    />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {guides.length > 0 && (
          <section className="border-b border-border">
            <div className="mx-auto max-w-[1240px] px-6 py-14">
              <h2 className="border-b border-border pb-3 text-xs font-medium text-muted-foreground">
                Guides using this tool
              </h2>
              <div className="mt-2 grid gap-x-10 sm:grid-cols-2">
                {guides.map((guide) => (
                  <Link
                    key={guide.slug}
                    to={`/guides/${guide.slug}`}
                    className="group flex items-start justify-between gap-4 border-b border-border/70 py-4"
                  >
                    <span className="text-[13px] font-medium leading-snug text-foreground group-hover:text-primary">
                      {guide.title}
                    </span>
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50 group-hover:text-primary" strokeWidth={1.5} />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="border-t border-border bg-foreground">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-6 py-12 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="max-w-lg text-[24px] font-medium leading-tight tracking-[-0.01em] text-background">
                Use {tool.name} on your own products
              </h2>
              <p className="mt-2 text-sm text-background/60">Free to start. Paid plans only raise the limit.</p>
            </div>
            <Link to={tool.appPath} className="flex-shrink-0">
              <Button size="lg" className="gap-2 bg-background text-foreground hover:bg-background/90">
                Open the tool
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default ToolPreviewPage;

