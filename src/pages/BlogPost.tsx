import { useParams, Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { ArrowLeft, ArrowRight, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { getBlogPost, getBlogPosts } from "./Blog";
import { ArticleSchema } from "@/components/JsonLd";
import { useAuth } from "@/hooks/useAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const categories: Record<string, string> = {
  "ecommerce-tips": "Ecommerce Tips",
  "amazon-seller": "Amazon Seller Tips",
  "meesho-seller": "Meesho Seller Guide",
  "product-research": "Product Research",
};

const BlogPost = () => {
  const { user } = useAuth();
  const { slug } = useParams<{ slug: string }>();
  const post = getBlogPost(slug || "");
  const allPosts = getBlogPosts();
  const relatedPosts = allPosts.filter(p => p.id !== slug).slice(0, 3);

  if (!post) {
    return (
      <>
      <SEO title="Post Not Found" description="The requested blog post was not found" path={`/blog/${slug}`} />
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em]">Post Not Found</h1>
          <Button asChild>
            <Link to="/blog">Back to Blog</Link>
          </Button>
        </div>
      </main>
      </>
    );
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: post.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <>
    <SEO title={post?.title || "Blog Post"} description={post?.excerpt || "Ecommerce blog post"} path={`/blog/${slug}`} />
    <ArticleSchema title={post.title} description={post.excerpt || ""} image={post.image || ""} datePublished={post.date || new Date().toISOString()} />
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero image */}
      <div className="border-b border-border bg-secondary">
        <div className="mx-auto max-w-[1240px] px-6 py-6">
          <div className="aspect-[21/9] overflow-hidden rounded-xl border border-border">
            <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      {/* Article */}
      <article className="mx-auto max-w-[760px] px-6 py-10 md:py-14">
        <Link
          to="/blog"
          className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          All articles
        </Link>

        <div className="flex items-center gap-2">
          <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
            {categories[post.category] || post.category}
          </span>
          {(post as any).readTime && (
            <span className="font-mono text-[10px] text-muted-foreground">{(post as any).readTime}</span>
          )}
        </div>

        <h1 className="mt-4 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[36px]">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-border pb-5 text-xs text-muted-foreground">
          <span>{post.author}</span>
          <span className="text-muted-foreground/40">·</span>
          <span className="font-mono tnum">{post.date}</span>
          <button
            onClick={handleShare}
            className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Share
          </button>
        </div>

        <div className="prose prose-sm mt-8 max-w-none prose-headings:font-medium prose-headings:tracking-[-0.01em] prose-h2:mt-10 prose-h2:text-[22px] prose-h3:text-[17px] prose-p:leading-[1.75] prose-p:text-foreground/85 prose-li:leading-relaxed prose-li:text-foreground/85 prose-strong:text-foreground prose-a:text-primary prose-code:rounded prose-code:bg-secondary prose-code:px-1 prose-code:py-0.5 prose-code:text-[13px] prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-border prose-pre:bg-secondary">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-xl border border-border bg-card p-6 md:p-8">
          <h2 className="text-[18px] font-medium leading-snug text-foreground">
            Try this on your own listing
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            The tools are free to start: keywords, listing score, image cleanup and GST invoices
          </p>
          <Link to={user ? "/chat" : "/login"} className="mt-5 inline-block">
            <Button className="gap-2">
              {user ? "Open dashboard" : "Start free"}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </Link>
        </div>

        {/* Related */}
        {relatedPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="border-b border-border pb-3 text-xs font-medium text-muted-foreground">Read next</h2>
            <div className="grid gap-x-6 sm:grid-cols-3">
              {relatedPosts.map((rp) => (
                <Link key={rp.id} to={`/blog/${rp.id}`} className="group border-b border-border/70 py-4">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg border border-border bg-secondary">
                    <img
                      src={rp.image}
                      alt={rp.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="mt-2.5 text-[13px] font-medium leading-snug text-foreground group-hover:text-primary">
                    {rp.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <SiteFooter />
    </main>
    </>
  );
};

export default BlogPost;
