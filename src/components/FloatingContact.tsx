import { Phone, MessageCircle } from "lucide-react";

export function FloatingContact({ wa, phone }: { wa: string; phone?: string }) {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3">
      {phone && <a href={`tel:+91${phone}`} aria-label="Call" className="grid h-13 w-13 place-items-center rounded-full bg-navy text-white shadow-lg ring-2 ring-white"><Phone className="h-6 w-6" /></a>}
      <a href={wa} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid h-13 w-13 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-2 ring-white"><MessageCircle className="h-6 w-6" /></a>
    </div>
  );
}
