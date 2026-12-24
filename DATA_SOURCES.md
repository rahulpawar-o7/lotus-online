# Government data sources: rules

The importer (`src/lib/importers/rss.ts`) only reads **public RSS/Atom feeds over https** (with SSRF protection blocking private/local addresses).

It refuses to run unless ALL of these hold:
1. The owner added the source and ticked the confirmation that terms of use and robots.txt allow automated access.
2. The source is enabled.
3. `robots.txt` does not disallow the feed path.

It never logs in, never solves CAPTCHAs and never scrapes HTML pages.

Imported items go to **Import Review** as *pending*. "Make draft" creates a draft marked `imported` with the original source URL. A human must then fill the Last verified date and press Publish. Nothing imported is ever published automatically.

## Official RSS feeds found (verify terms & robots.txt before enabling)
None are pre-enabled automatically; add any you want in **Dashboard > Import Review**:

| Source | Portal | Feed URL | Suggested type |
|---|---|---|---|
| PIB India (English Press Releases) | https://pib.gov.in/RssFeed.aspx | `https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3` | `announcement` |
| PIB India (Hindi Press Releases) | https://pib.gov.in/RssFeed.aspx | `https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3` | `announcement` |
| Reserve Bank of India (Press Releases) | https://rbi.org.in/Scripts/rss.aspx | `https://rbi.org.in/pressreleases_rss.xml` | `announcement` |
| Reserve Bank of India (Notifications) | https://rbi.org.in/Scripts/rss.aspx | `https://m.rbi.org.in/notifications_rss.xml` | `announcement` |
| SEBI (Press Releases & Orders) | https://www.sebi.gov.in | `https://www.sebi.gov.in/sebirss.xml` | `announcement` |

## Portals without a centralized public RSS feed (enter manually)
- **Government of Madhya Pradesh (`mp.gov.in`)** — no centralized domain-wide RSS feed found.
- **Employment News (`employmentnews.gov.in`)** — no official RSS feed published.
- **myScheme.gov.in, MPOnline, MPESB, MPPSC, National Career Service, National Scholarship Portal** — check each portal's official API/terms before automating; until then, enter verified items manually via **+ Add New Update**.

## Adding another kind of source (developer)
Add a file in `src/lib/importers/` that returns `FeedItem[]` and call it from `runSource`. The `external_sources.source_type` column already allows `api`.
