// Fallback catalogue (mirrors supabase/seed.sql). The live site reads from the database;
// this keeps the site working before Supabase is connected.
export type Svc = { slug: string; cat: string; en: string; hi: string; desc: string; desc_hi?: string | null; icon: string; price?: string | null; image?: string | null; details?: string | null; details_hi?: string | null };
export type Cat = { slug: string; en: string; hi: string; icon: string };

export const CATEGORIES: Cat[] = [
  { slug: "business-registration", en: "Business Registration & Compliance", hi: "व्यापार पंजीयन एवं अनुपालन", icon: "Briefcase" },
  { slug: "tax-finance", en: "Taxation & Financial Services", hi: "कर एवं वित्तीय सेवाएं", icon: "Receipt" },
  { slug: "govt-digital", en: "Government & Digital Services", hi: "सरकारी एवं डिजिटल सेवाएं", icon: "Landmark" },
  { slug: "import-export", en: "Import & Export Services", hi: "आयात-निर्यात सेवाएं", icon: "Ship" },
  { slug: "licences-certificates", en: "Licences & Certificates", hi: "लाइसेंस एवं प्रमाण-पत्र", icon: "BadgeCheck" },
  { slug: "other", en: "Other Services", hi: "अन्य सेवाएं", icon: "Layers" },
];

const s = (cat: string, slug: string, en: string, hi: string, desc: string, icon: string): Svc => ({ cat, slug, en, hi, desc, icon });
export const SERVICES: Svc[] = [
  s("business-registration","startup-registration","Startup Registration","स्टार्टअप रजिस्ट्रेशन","Help with registering your startup and getting the paperwork in order.","Rocket"),
  s("business-registration","firm-registration","Firm Registration","फर्म रजिस्ट्रेशन","Partnership and proprietorship firm registration support.","Building"),
  s("business-registration","society-registration","Society Registration","सोसायटी रजिस्ट्रेशन","Registration support for societies and associations.","Users"),
  s("business-registration","private-limited-llp","Private Limited & LLP Registration","प्राइवेट लिमिटेड / एलएलपी","Company and LLP incorporation support.","Building2"),
  s("business-registration","gst-registration","GST Registration","जीएसटी रजिस्ट्रेशन","GST registration and related documentation help.","FileText"),
  s("business-registration","trademark-registration","Trademark Registration","ट्रेडमार्क रजिस्ट्रेशन","Protect your brand name and logo with trademark filing support.","Shield"),
  s("business-registration","iso-certificate","ISO Certificate","आईएसओ सर्टिफिकेट","Assistance with ISO certification.","Award"),
  s("business-registration","msme-assistance","MSME-related Assistance","एमएसएमई सहायता","Help with MSME / Udyam related paperwork.","Factory"),
  s("tax-finance","itr-filing","ITR Filing","आईटीआर फाइलिंग","Income tax return filing for individuals and businesses.","Calculator"),
  s("tax-finance","gst-services","GST-related Services","जीएसटी संबंधित सेवाएं","Return filing and GST documentation assistance.","Receipt"),
  s("govt-digital","mp-online","MP Online Services","एमपी ऑनलाइन","Services available through MP Online.","Globe"),
  s("govt-digital","digital-signature","Digital Signature Certificate","डिजिटल सिग्नेचर","DSC for tenders, GST, ITR and other filings. Franchise enquiries welcome.","PenTool"),
  s("govt-digital","e-tender","E-Tender","ई-टेंडर","Registration and filing support for e-tenders.","FileSignature"),
  s("govt-digital","pan-card","PAN Card Services","पेन कार्ड","New PAN, correction and related services. Franchise enquiries welcome.","IdCard"),
  s("govt-digital","money-transfer","Money Transfer","मनी ट्रांसफर","Domestic money transfer service.","Send"),
  s("govt-digital","aadhaar-withdrawal","Aadhaar-based Cash Withdrawal","आधार से पैसे निकासी","Cash withdrawal using Aadhaar, as per authorised service availability.","Fingerprint"),
  s("import-export","ad-code","AD Code Registration","एडी कोड","AD Code registration with customs.","Anchor"),
  s("import-export","iec","IEC Registration","आईईसी","Import Export Code registration.","Earth"),
  s("import-export","icegate","ICEGATE Registration","आईसीईगेट","ICEGATE portal registration.","DoorOpen"),
  s("import-export","rcmc","RCMC Registration","आरसीएमसी","Registration Cum Membership Certificate support.","Stamp"),
  s("import-export","apeda-spices","APEDA & Spices Board Assistance","एपेडा / स्पाइसेस बोर्ड","Assistance for APEDA and Spices Board related registrations.","Wheat"),
  s("licences-certificates","fssai","FSSAI Registration (State/Central)","एफएसएसएआई","Food licence and registration, State and Central.","Utensils"),
  s("licences-certificates","medical-licence","Medical Licence Assistance","मेडिकल लाइसेंस","Help with medical licence paperwork.","Stethoscope"),
  s("licences-certificates","clinic-registration","Clinic Registration","क्लिनिक रजिस्ट्रेशन","Clinic registration support.","Hospital"),
  s("licences-certificates","pollution-control","Pollution Control Certificate","प्रदूषण नियंत्रण प्रमाण-पत्र","Pollution control certificate assistance.","Leaf"),
  s("licences-certificates","gumasta","Gumasta (Shop) Licence","गुमास्ता लाइसेंस","Shop and establishment licence.","Store"),
  s("licences-certificates","life-certificate","Life Certificate","लाइफ सर्टिफिकेट","Life certificate for pensioners.","HeartPulse"),
  s("licences-certificates","income-certificate","Income Certificate","आय प्रमाण-पत्र","Income certificate application support.","FileCheck"),
  s("licences-certificates","domicile-certificate","Domicile (Mool Niwasi) Certificate","मूल निवासी प्रमाण-पत्र","Domicile certificate application support.","MapPin"),
  s("licences-certificates","caste-certificate","Caste Certificate","जाति प्रमाण-पत्र","Caste certificate application support.","FileBadge"),
  s("other","darpan","DARPAN Registration","दर्पण रजिस्ट्रेशन","NITI Aayog DARPAN portal registration.","LayoutDashboard"),
  s("other","esic-epf","ESIC & EPF Registration","ईएसआईसी / ईपीएफ","Employee insurance and provident fund registration.","ShieldPlus"),
  s("other","gem-portal","GeM Portal Registration","जेम पोर्टल","Government e-Marketplace seller registration.","ShoppingBag"),
  s("other","kv-fees","K.V. Fees","केवी फीस","Kendriya Vidyalaya fee payment.","GraduationCap"),
  s("other","pf-withdrawal","PF Withdrawal Assistance","पीएफ विड्रॉल","Help with provident fund withdrawal claims.","PiggyBank"),
];

export const ICON_NAMES = [...new Set([...SERVICES.map((s) => s.icon), ...CATEGORIES.map((c) => c.icon), "Briefcase", "Sparkles", "Phone"])].sort();

// Admin-uploaded image wins; otherwise the bundled icon artwork for the built-in services.
export const serviceImage = (s: Svc) => s.image || (SERVICES.some((x) => x.slug === s.slug) ? `/services/${s.slug}.webp` : null);
