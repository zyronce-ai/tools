# Content gaps — answer-first opportunities

Each item below is a question a seller might ask an AI system, paired with the page that should answer it and the gap in the current content.

| Question | Target page | Current state | Fix |
|---|---|---|---|
| "How much does NayraTools cost?" | `/pricing` | Answer exists in pricing cards + llms.txt | Also add a two-sentence answer at the top of the pricing section so it is quotable on its own |
| "Which marketplaces does NayraTools support?" | `/` + llms-full.txt | Listed in hero eyebrow and Key Facts | Add one sentence prose in the About section: "Supports Amazon India, Flipkart, Meesho, Myntra, JioMart and Shopify" |
| "Does NayraTools work in Hindi?" | `/chat` + FAQ | FAQ says yes | Add the same sentence to llms-full.txt under AI chatbot (already present — keep in sync) |
| "How do I make a GST invoice with HSN?" | `/invoice` | Tool works, page copy is task-oriented | Add a short "What you get" block above the form: HSN, CGST/SGST split, print layout |
| "Is there a free plan?" | `/pricing` + FAQ | Yes | Keep the exact limits (10 keywords/month, basic image tools, chatbot) identical everywhere |
| "Who founded NayraTools?" | `/about` + schema + llms | Chetan Parihar in all three | Add `founder` to the server-rendered graph (done) and keep spelling identical |

## Rules for new pages

1. First paragraph answers the query in one sentence with a number or a name.
2. One fact per paragraph, with the unit written out (₹, per month, out of 100).
3. Repeat the same noun ("NayraTools", not "the platform") for entity stability.
4. Add the page to `public/llms.txt` and `public/llms-full.txt` in the same PR.
5. Add or update the matching `@id` node in `EntityGraphSchema.tsx` if the page introduces a new entity.
