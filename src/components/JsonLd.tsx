import { Helmet } from "react-helmet-async";

const SITE = "https://tool.nayratrendz.in";
const ORG_ID = `${SITE}/#organization`;

/** Kept for call sites that still import it. The canonical Organization lives
 *  in EntityGraphSchema; this is a reference to the same @id, not a duplicate. */
export function OrganizationSchema() {
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@id": ORG_ID })}</script>
    </Helmet>
  );
}

/** Kept for call sites that still import it. Canonical WebSite is in the graph. */
export function WebSiteSchema() {
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@id": `${SITE}/#website` })}</script>
    </Helmet>
  );
}

interface Breadcrumb {
  name: string;
  path: string;
}

export function BreadcrumbSchema({ items }: { items: Breadcrumb[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE}${item.path}`,
    })),
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

export function ArticleSchema({
  title,
  description,
  image,
  datePublished,
  author = "NayraTools",
}: {
  title: string;
  description: string;
  image?: string;
  datePublished: string;
  author?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image ? `${SITE}${image}` : `${SITE}/og-image.svg`,
    datePublished,
    author: { "@type": "Organization", "@id": ORG_ID },
    publisher: { "@type": "Organization", "@id": ORG_ID },
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}

interface QA {
  question: string;
  answer: string;
}

export function FAQSchema({ questions }: { questions: QA[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
}