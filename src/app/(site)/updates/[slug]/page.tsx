import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/lang";
import { getUpdate, relatedUpdates } from "@/lib/updates";
import { UpdateDetail } from "@/components/UpdateDetail";
import { kindPath } from "@/lib/status";

type P = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
const KINDS = ["scholarship","admission","result","exam","admit_card","form","tender","announcement","business","article"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const u = await getUpdate(slug, KINDS);
  if (!u) return {};
  const desc = u.short_description ?? `${u.title} - ${u.department ?? "Government update"}. Eligibility, dates and how to apply.`;
  const img = u.image_url ? [u.image_url] : undefined;
  return { title: u.title, description: desc.slice(0, 160), alternates: { canonical: `${kindPath(u.kind)}/${u.slug}` },
    openGraph: { title: u.title, description: desc.slice(0, 160), type: "article", images: img } };
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const u = await getUpdate(slug, KINDS);
  if (!u) notFound();
  const [lang, related] = await Promise.all([getLang(), relatedUpdates(u)]);
  const ld: Record<string, unknown> = u.kind === "vacancy" && u.department
    ? { "@context": "https://schema.org", "@type": "JobPosting", title: u.title, description: u.short_description ?? u.title, datePosted: u.publish_at, validThrough: u.last_date,
        hiringOrganization: { "@type": "Organization", name: u.department }, jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressRegion: "Madhya Pradesh", addressCountry: "IN", addressLocality: u.location ?? undefined } } }
    : { "@context": "https://schema.org", "@type": "Article", headline: u.title, description: u.short_description ?? u.title, datePublished: u.publish_at, dateModified: u.last_verified_at ?? u.publish_at, image: u.image_url ?? undefined,
        publisher: { "@type": "Organization", name: "LOTUS ONLINE SERVICES" } };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><UpdateDetail u={u} related={related} lang={lang} /></>);
}
