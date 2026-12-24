export const KINDS: { value: string; label: string; group: string }[] = [
  { value: "scheme", label: "Government Scheme", group: "Schemes" },
  { value: "vacancy", label: "Job Vacancy", group: "Vacancies" },
  { value: "scholarship", label: "Scholarship", group: "Education" },
  { value: "admission", label: "Admission", group: "Education" },
  { value: "result", label: "Result", group: "Education" },
  { value: "exam", label: "Exam Notification", group: "Education" },
  { value: "admit_card", label: "Admit Card", group: "Education" },
  { value: "form", label: "Government Form", group: "Other" },
  { value: "tender", label: "Government Tender", group: "Other" },
  { value: "business", label: "Business Update", group: "Other" },
  { value: "announcement", label: "Public Announcement", group: "Other" },
  { value: "article", label: "News / Article", group: "Other" },
];
export const kindLabel = (k: string) => KINDS.find((x) => x.value === k)?.label ?? k;

export function slugify(s: string) {
  const base = s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
  return base || "update";
}

// "Last date: 2026-01-31" per line  ->  [{label, date}]
export function parseDates(text: string) {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.lastIndexOf(":");
    return i > 0 ? { label: l.slice(0, i).trim(), date: l.slice(i + 1).trim() } : { label: l, date: "" };
  });
}
export const datesToText = (d: unknown) =>
  Array.isArray(d) ? d.map((x: { label: string; date: string }) => `${x.label}: ${x.date}`).join("\n") : "";
