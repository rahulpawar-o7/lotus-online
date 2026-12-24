import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseFeed, isSafeFeedUrl } from "../src/lib/importers/rss.ts";

describe("isSafeFeedUrl", () => {
  it("allows public https URLs", () => {
    assert.equal(isSafeFeedUrl("https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3"), true);
    assert.equal(isSafeFeedUrl("https://rbi.org.in/pressreleases_rss.xml"), true);
  });

  it("blocks http, localhost, and private IP ranges", () => {
    assert.equal(isSafeFeedUrl("http://example.com/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://localhost/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://127.0.0.1/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://10.0.0.5/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://192.168.1.1/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://169.254.169.254/latest/meta-data"), false);
    assert.equal(isSafeFeedUrl("https://172.16.0.1/feed.xml"), false);
    assert.equal(isSafeFeedUrl("https://internal.local/rss"), false);
  });
});

describe("parseFeed", () => {
  it("parses RSS 2.0 items with CDATA and HTML entities", () => {
    const xml = `
      <rss version="2.0"><channel>
        <item>
          <guid>item-1</guid>
          <title><![CDATA[New Scheme &amp; Update &#8211; 2026]]></title>
          <link>https://example.gov.in/scheme-1</link>
          <description><![CDATA[<p>Details &lt;b&gt;here&lt;/b&gt;</p>]]></description>
          <pubDate>Mon, 15 Jun 2026 10:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Invalid link item</title>
          <link>javascript:alert(1)</link>
        </item>
      </channel></rss>`;
    const items = parseFeed(xml);
    assert.equal(items.length, 1);
    assert.equal(items[0].id, "item-1");
    assert.equal(items[0].title, "New Scheme & Update \u2013 2026");
    assert.equal(items[0].link, "https://example.gov.in/scheme-1");
    assert.ok(items[0].summary.includes("Details"));
  });

  it("parses Atom entries preferring rel=alternate link", () => {
    const atom = `
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <id>tag:gov,2026:1</id>
          <title>Atom Notice</title>
          <link rel="self" href="https://example.gov.in/self" />
          <link rel='alternate' href='https://example.gov.in/notice-1?a=1&amp;b=2' />
          <summary>Short note</summary>
          <updated>2026-06-15T00:00:00Z</updated>
        </entry>
      </feed>`;
    const items = parseFeed(atom);
    assert.equal(items.length, 1);
    assert.equal(items[0].link, "https://example.gov.in/notice-1?a=1&b=2");
    assert.equal(items[0].published, "2026-06-15T00:00:00Z");
  });
});
