import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
export const metadata: Metadata = { title: "About Us", description: "LOTUS ONLINE SERVICES: a Khandwa-based digital services and business support provider run by Sachin Soni and Nitin Soni." };
export default async function About() {
  const hi = (await getLang()) === "hi";
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{hi ? "हमारे बारे में" : "About LOTUS ONLINE SERVICES"}</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-soft">
        <p>{hi ? "लोटस ऑनलाइन सर्विसेज़ पड़ावा, खंडवा में स्थित है और सचिन सोनी तथा नितिन सोनी द्वारा संचालित है। हम सरकारी सेवाओं, बिज़नेस रजिस्ट्रेशन और डिजिटल सेवाओं में आम लोगों और व्यापारियों की मदद करते हैं।" : "LOTUS ONLINE SERVICES is based in Padawa, Khandwa and run by Sachin Soni and Nitin Soni. We help individuals and businesses with government services, business registrations and digital services."}</p>
        <p>{hi ? "हम MP Online के अंतर्गत पंजीकृत हैं। हम एक स्वतंत्र सेवा प्रदाता हैं, कोई सरकारी विभाग नहीं।" : "We are registered with MP Online. We are an independent service provider, not a government department."}</p>
        <p>{hi ? "हमारा लक्ष्य है कि आपको काम शुरू करने से पहले ही दस्तावेज़ और लागत की साफ़ जानकारी मिले।" : "Our aim is simple: you should know the documents and the cost before any work begins."}</p>
      </div>
    </div>
  );
}
