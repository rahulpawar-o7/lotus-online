import * as L from "lucide-react";
export function Icon({ name, className }: { name: string; className?: string }) {
  const C = (L as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name] ?? L.Layers;
  return <C className={className} />;
}
