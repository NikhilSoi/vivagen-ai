# VivaGen AI
Entrepreneurial Finance M&A viva tool: three researched deal questions plus two hypothetical numerical questions, including equity split/share allocation.

Live app: https://nikhilsoi.github.io/vivagen-ai/

## AI mode
Enter both companies and your private lecturer access token. Cloudflare calls OpenAI web search to research the acquisition and generate examiner guidance. Review the summary, citations, deal status and assumptions before using the questions. AI output can be inaccurate. No student submission is read or assessed automatically.

The Cloudflare Worker is deployed as `vivagen-api`. Health: https://vivagen-api.nikhil-soi1989.workers.dev/health
Endpoint: `POST /api/generate`, JSON `{acquirer,target,level}` (level: easy, medium, hard), with `Authorization: Bearer <lecturer token>`.

Configure encrypted production secrets in Cloudflare:
- `OPENAI_API_KEY`: OpenAI API key, never place it in GitHub or the frontend.
- `VIVA_ACCESS_TOKEN`: long, random private lecturer access token.
Optional runtime variable `OPENAI_MODEL` overrides the default `gpt-4.1-mini`.

OpenAI API usage and web search incur charges. CORS permits https://nikhilsoi.github.io; authentication is enforced server-side. The lecturer token authorises paid requests, so keep it private. There is no per-user quota or rate limiter yet.

## Offline mode
Untick AI research to use the original question bank without network requests. Company-specific facts are not researched in this mode. Open index.html with engine.js and app.js beside it to run locally.

## Privacy and limitations
AI mode sends company names and difficulty to Cloudflare and OpenAI. Student references, marks and feedback remain in page memory until exported or cleared. No database, tracking or browser storage is implemented. Refreshing loses unsaved records and the entered token. Use anonymous references and university-approved storage for exports.

Student view only hides examiner controls visually; it is not an access-control boundary. Lecturer judgement remains final. Marks use provisional equal weighting. All numerical scenarios are hypothetical, with simplified assumptions. There is no submission upload or duplicate prevention.

## Hosting and checks
GitHub Pages: Settings > Pages > Deploy from a branch > main > / (root).
Run `node test.js` for the offline generator checks. A successful health check confirms the Worker is running; a real AI generation is needed to verify key validity, billing and model access.
