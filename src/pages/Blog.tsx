import { useState } from "react";

import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Tag, TrendingUp, BookOpen, Sparkles, Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const categories = [
  { id: "all", label: "All posts", icon: BookOpen },
  { id: "ecommerce-tips", label: "Ecommerce tips", icon: TrendingUp },
  { id: "amazon-seller", label: "Amazon seller tips", icon: Sparkles },
  { id: "meesho-seller", label: "Meesho seller guide", icon: Tag },
  { id: "product-research", label: "Product research", icon: Search },
];

const blogPosts = [
  {
    id: "top-10-ecommerce-tools-2026",
    title: "Top 10 Ecommerce Tools Every Online Seller Needs in 2026",
    excerpt: "Discover the must-have tools that can help you automate your online selling business and increase profits by up to 3x.",
    category: "ecommerce-tips",
    author: "NayraTools Team",
    date: "March 5, 2026",
    readTime: "8 min read",
    featured: true,
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=500&fit=crop",
    content: `
## Top 10 Ecommerce Tools Every Online Seller Needs in 2026

Running an online business in 2026 requires smart tools that save time and boost sales. Here are the top 10 tools every seller should use:

### 1. AI Content Writer
Generate compelling product descriptions in seconds. AI-powered writers understand SEO and can create unique content for every product listing.

### 2. Keyword Research Tool
Finding the right keywords is crucial for visibility. Use tools that analyze search trends and suggest high-ranking keywords specific to your marketplace.

### 3. Pricing Calculator
Understanding fees, margins, and profit is essential. A good pricing calculator helps you set competitive prices while maintaining healthy margins.

### 4. Image Enhancement Tools
Product images make or break sales. Tools like background removers, image upscalers, and banner makers help create professional visuals.

### 5. Competitor Analysis
Stay ahead by analyzing what your competitors are doing. Track their pricing, keywords, and listing strategies.

### 6. GST Invoice Generator
For Indian sellers, GST-compliant invoicing is mandatory. Automated invoice generators save hours of manual work.

### 7. Listing Scorer
Get your listing scored and optimized with AI suggestions. Improve your product title, description, and images for better conversion.

### 8. AI Chatbot
Get instant answers to your ecommerce questions without searching through forums and articles.

### 9. Banner Maker
Create eye-catching promotional banners for your store, social media, and marketplace listings.

### 10. Text-to-Speech
Convert your product descriptions to audio for accessibility and multi-channel marketing.

---

**Pro Tip:** Using an all-in-one platform like NayraTools gives you access to all these tools in one dashboard, saving you both time and money.
    `,
  },
  {
    id: "amazon-listing-optimization-guide",
    title: "Complete Guide to Amazon Listing Optimization",
    excerpt: "Learn step-by-step how to optimize your Amazon product listings for maximum visibility and sales conversion.",
    category: "amazon-seller",
    author: "NayraTools Team",
    date: "March 3, 2026",
    readTime: "10 min read",
    featured: true,
    image: "https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=800&h=500&fit=crop",
    content: `
## Complete Guide to Amazon Listing Optimization

Amazon is one of the largest marketplaces in the world. Here's how to optimize your listings:

### Title Optimization
- Include primary keywords naturally
- Keep it under 200 characters
- Include brand name, product type, key features
- Use proper capitalization

### Bullet Points
- Highlight 5 key benefits
- Start each with a capital letter
- Include relevant keywords
- Focus on customer pain points

### Product Description
- Tell a story about your product
- Use HTML formatting for readability
- Include secondary keywords
- Add a clear call-to-action

### Backend Keywords
- Use all available character space
- Don't repeat words from title
- Include misspellings and synonyms
- Add regional variations

### Images
- Use high-resolution images (1000x1000 minimum)
- Show product from multiple angles
- Include lifestyle images
- Add infographics highlighting features

---

**Use NayraTools' Listing Scorer** to get an instant analysis of your Amazon listing with actionable improvement suggestions.
    `,
  },
  {
    id: "meesho-seller-beginner-guide",
    title: "Meesho Seller Guide: Start Selling in 7 Days",
    excerpt: "A complete beginner's guide to starting your Meesho selling journey with tips for catalog creation and order management.",
    category: "meesho-seller",
    author: "NayraTools Team",
    date: "February 28, 2026",
    readTime: "7 min read",
    featured: false,
    image: "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?w=800&h=500&fit=crop",
    content: `
## Meesho Seller Guide: Start Selling in 7 Days

Meesho is one of India's fastest-growing marketplaces. Here's your 7-day plan to start selling:

### Day 1-2: Registration & Setup
- Register on Meesho Supplier Hub
- Complete KYC verification
- Set up your business profile

### Day 3-4: Product Research
- Identify trending products in your niche
- Analyze competition and pricing
- Source products from manufacturers or wholesalers

### Day 5-6: Catalog Creation
- Take high-quality product photos
- Write compelling product descriptions
- Set competitive pricing with proper margins
- Upload your catalog

### Day 7: Go Live
- Review all listings
- Set up order notifications
- Prepare packaging materials
- Start fulfilling orders

### Tips for Success
1. **Price competitively** — Meesho buyers are price-sensitive
2. **Use quality images** — Remove backgrounds for a professional look
3. **Write clear descriptions** — Include size, material, and care instructions
4. **Ship on time** — Fast delivery improves your seller rating
5. **Handle returns gracefully** — Good customer service builds reputation

---

**Use NayraTools' Product Keywords** tool to find the best keywords for your Meesho listings and improve discoverability.
    `,
  },
  {
    id: "product-research-strategies",
    title: "5 Product Research Strategies That Actually Work",
    excerpt: "Stop guessing which products to sell. Use these proven research strategies to find winning products every time.",
    category: "product-research",
    author: "NayraTools Team",
    date: "February 25, 2026",
    readTime: "6 min read",
    featured: false,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop",
    content: `
## 5 Product Research Strategies That Actually Work

Finding the right product to sell is the foundation of ecommerce success. Here are 5 strategies:

### 1. Trend Analysis
- Use Google Trends to identify rising searches
- Monitor social media for trending products
- Check marketplace bestseller lists regularly

### 2. Competition Gap Analysis
- Find products with high demand but low competition
- Look for listings with poor quality that you can improve
- Analyze competitor reviews for product improvement ideas

### 3. Seasonal Product Planning
- Plan inventory around festivals and seasons
- Stock up 2-3 months before peak season
- Track year-over-year seasonal trends

### 4. Customer Pain Point Method
- Read customer reviews on existing products
- Identify common complaints
- Find or create products that solve these issues

### 5. Cross-Platform Research
- Compare products across Amazon, Flipkart, and Meesho
- Find products popular on one platform but missing on another
- Use price differences to your advantage

---

**Use NayraTools' Competitor Analysis** to automatically research your competition and find market gaps.
    `,
  },
  {
    id: "ecommerce-seo-tips",
    title: "SEO Tips for Ecommerce: Rank Higher on Marketplaces",
    excerpt: "Master marketplace SEO with these actionable tips to increase your product visibility and organic traffic.",
    category: "ecommerce-tips",
    author: "NayraTools Team",
    date: "February 20, 2026",
    readTime: "9 min read",
    featured: false,
    image: "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=800&h=500&fit=crop",
    content: `
## SEO Tips for Ecommerce: Rank Higher on Marketplaces

Search optimization on marketplaces works differently than Google SEO. Here's what you need to know:

### Keyword Placement
- Primary keyword in the first 80 characters of title
- Secondary keywords in bullet points
- Long-tail keywords in product description
- Backend search terms for additional coverage

### Image Optimization
- Use high-resolution images with white background
- Add alt text where possible
- Include product name in image file names

### Pricing Strategy
- Competitive pricing improves search ranking
- Offer discounts during promotional events
- Use psychological pricing (₹499 vs ₹500)

### Customer Reviews
- More positive reviews = higher ranking
- Respond to negative reviews professionally
- Encourage reviews through follow-up messages

### Performance Metrics
- Maintain high order fulfillment rate
- Keep return rate low
- Respond to customer queries quickly

---

**Use NayraTools' Product Keywords** to discover high-ranking keywords tailored to your specific marketplace.
    `,
  },
  {
    id: "amazon-ppc-guide",
    title: "Amazon PPC Guide for Indian Sellers",
    excerpt: "Learn how to set up and optimize Amazon PPC campaigns to maximize your ROI on the Indian marketplace.",
    category: "amazon-seller",
    author: "NayraTools Team",
    date: "February 15, 2026",
    readTime: "11 min read",
    featured: false,
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=500&fit=crop",
    content: `
## Amazon PPC Guide for Indian Sellers

Amazon PPC (Pay-Per-Click) advertising is essential for visibility. Here's how to master it:

### Types of Amazon Ads
1. **Sponsored Products** — Appear in search results
2. **Sponsored Brands** — Banner ads at top of search
3. **Sponsored Display** — Retargeting ads

### Setting Up Your First Campaign
- Start with Automatic campaigns to discover keywords
- Set a daily budget of ₹200-500 for testing
- Run for 2 weeks before optimizing

### Optimization Tips
- Review Search Term Reports weekly
- Add negative keywords to reduce wasted spend
- Increase bids on high-converting keywords
- Decrease or pause low-performing keywords

### Budget Management
- Start small and scale winners
- Allocate 10-15% of revenue to advertising
- Track ACoS (Advertising Cost of Sales) closely
- Target ACoS below 30% for profitability

---

**Use NayraTools' Keyword Tool** to find the best keywords for your Amazon PPC campaigns.
    `,
  },
];

export function getBlogPosts() {
  return blogPosts;
}

export function getBlogPost(id: string) {
  return blogPosts.find((p) => p.id === id);
}

const Blog = () => {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPosts = blogPosts.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch = searchQuery === "" || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredPosts = blogPosts.filter(p => p.featured);
  const regularPosts = filteredPosts.filter(p => !p.featured || activeCategory !== "all" || searchQuery !== "");
  const listPosts = activeCategory === "all" && searchQuery === "" ? regularPosts.filter((p) => !p.featured) : regularPosts;

  return (
    <>
    <SEO title="Ecommerce Blog" description="Ecommerce selling tips, AI tool guides, and product listing strategies for Amazon, Flipkart & Shopify sellers in India" path="/blog" />
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1240px] px-6 py-14 md:py-20">
          <p className="font-mono text-xs text-muted-foreground">Writing · {blogPosts.length} articles</p>
          <h1 className="mt-4 max-w-2xl text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-foreground md:text-[42px]">
            Notes on selling online in India
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            What we have learned about listings, keywords, pricing and GST while building tools for
            Amazon, Flipkart and Meesho sellers
          </p>

          <div className="relative mt-8 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
            <Input
              placeholder="Search articles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 pl-9"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <div className="border-b border-border">
        <div className="mx-auto max-w-[1240px] px-6 py-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] transition-colors duration-150 ${
                    active
                      ? "bg-foreground font-medium text-background"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured */}
      {activeCategory === "all" && searchQuery === "" && featuredPosts.length > 0 && (
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1240px] px-6 py-10 md:py-14">
            <h2 className="text-xs font-medium text-muted-foreground">Featured</h2>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              {featuredPosts.map((post) => (
                <Link key={post.id} to={`/blog/${post.id}`} className="group">
                  <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-150 hover:border-foreground/25">
                    <div className="aspect-[16/9] overflow-hidden border-b border-border bg-secondary">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
                          {categories.find((c) => c.id === post.category)?.label}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">{post.readTime}</span>
                      </div>
                      <h3 className="mt-3 text-[17px] font-medium leading-snug text-foreground group-hover:text-primary">
                        {post.title}
                      </h3>
                      <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">{post.excerpt}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <span className="font-mono text-[10px] text-muted-foreground">{post.date}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-colors duration-150 group-hover:text-primary" strokeWidth={1.5} />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All posts */}
      <section>
        <div className="mx-auto max-w-[1240px] px-6 py-10 md:py-14">
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <h2 className="text-xs font-medium text-muted-foreground">
              {activeCategory === "all" && searchQuery === "" ? "All articles" : "Results"}
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground tnum">{listPosts.length}</span>
          </div>

          {listPosts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-foreground">No articles found</p>
              <p className="mt-1 text-[13px] text-muted-foreground">Try a different search or category</p>
            </div>
          ) : (
            <div className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {listPosts.map((post) => (
                <Link key={post.id} to={`/blog/${post.id}`} className="group">
                  <article className="flex h-full flex-col border-b border-border/70 py-5">
                    <div className="aspect-[16/10] overflow-hidden rounded-lg border border-border bg-secondary">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {categories.find((c) => c.id === post.category)?.label}
                      </span>
                      <span className="text-muted-foreground/40">·</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{post.readTime}</span>
                    </div>
                    <h3 className="mt-2 text-[15px] font-medium leading-snug text-foreground group-hover:text-primary">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                      {post.excerpt}
                    </p>
                    <span className="mt-3 font-mono text-[10px] text-muted-foreground">{post.date}</span>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Close */}
      <section className="border-t border-border bg-foreground">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-6 py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="max-w-lg text-[24px] font-medium leading-tight tracking-[-0.01em] text-background">
              Put these ideas to work on your next listing
            </h2>
            <p className="mt-2 text-sm text-background/60">Free plan, no card needed</p>
          </div>
          <Link to={user ? "/chat" : "/login"} className="flex-shrink-0">
            <Button size="lg" className="gap-2 bg-background text-foreground hover:bg-background/90">
              {user ? "Open dashboard" : "Start free"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
    </>
  );
};

export default Blog;
