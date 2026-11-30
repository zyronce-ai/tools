import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { FAQSchema } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { getGuideBySlug, guideCatalog } from "@/lib/guide-catalog";
import { getToolBySlug } from "@/lib/tool-catalog";
import NotFound from "./NotFound";

const SITE = "https://tool.nayratrendz.in";

/** Answer-first guide for one long-tail question. The answer sits in the first
 *  paragraph so search engines and AI systems can quote it without JS. */
const GuidePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug);
  if (!guide) return <NotFound />;

  const tool = getToolBySlug(guide.toolSlug);
  const guidePool = guideCatalog.filter((g) => g.toolSlug === guide.toolSlug);
  const relatedGuides = (guidePool.length ? guidePool : guideCatalog).filter((g) => g.slug !== guide.slug).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <SEO title={guide.title} description={guide.answer} path={`/guides/${guide.slug}`} />
      <FAQSchema questions={guide.faqs.map((f) => ({ question: f.q, answer: f.a }))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "HowTo",
                "@id": `${SITE}/guides/${guide.slug}#howto`,
                name: guide.title,
                description: guide.answer,
                step: guide.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s })),
              },
              {
                "@type": "Article",
                headline: guide.title,
                description: guide.answer,
                mainEntityOfPage: `${SITE}/guides/${guide.slug}`,
                publisher: { "@id": `${SITE}/#organization` },
              },
            ],
          }),
        }}
      />

      <SiteHeader />

      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-[820px] px-6 py-12 md:py-16">
            <p className="font-mono text-[11px] text-muted-foreground">Guide · NayraTools</p>
            <h1 className="mt-3 text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-foreground md:text-[38px]">
              {guide.title}
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-foreground/90">{guide.answer}</p>
            <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{guide.detail}</p>

            {tool && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to={tool.appPath}>
                  <Button size="lg" className="gap-2">
                    Open {tool.name}
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </Link>
                <Link
                  to={`/tools/${tool.slug}`}
                  className="flex h-11 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  Read the tool details
                </Link>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-[820px] px-6 py-10 md:py-14">
            <h2 className="text-[20px] font-medium tracking-[-0.01em] text-foreground">Steps</h2>
            <ol className="mt-5 border-t border-border">
              {guide.steps.map((step, i) => (
                <li key={step} className="flex gap-4 border-b border-border py-4">
                  <span className="mt-0.5 font-mono text-[11px] text-muted-foreground tnum">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[14px] leading-relaxed text-foreground/85">{step}</p>
                </li>
              ))}
            </ol>

            <h2 className="mt-12 text-[20px] font-medium tracking-[-0.01em] text-foreground">
              Common questions
            </h2>
            <dl className="mt-5 border-t border-border">
              {guide.faqs.map((faq) => (
                <div key={faq.q} className="border-b border-border py-4">
                  <dt className="text-[14px] font-medium text-foreground">{faq.q}</dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{faq.a}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-5">
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-foreground">Do this on your own product</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  Free to start, no card needed
                </p>
              </div>
              <Link to={tool?.appPath || "/login"} className="flex-shrink-0">
                <Button className="gap-2">
                  {tool ? `Open ${tool.name}` : "Start free"}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
              </Link>
            </div>

            <h2 className="mt-12 text-xs font-medium text-muted-foreground">More guides</h2>
            <div className="mt-2 grid gap-x-8 sm:grid-cols-2">
              {relatedGuides.map((g) => (
                <Link
                  key={g.slug}
                  to={`/guides/${g.slug}`}
                  className="group border-b border-border/70 py-3.5"
                >
                  <p className="text-[13px] font-medium leading-snug text-foreground group-hover:text-primary">
                    {g.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                    {g.answer}
                  </p>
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

export default GuidePage;
