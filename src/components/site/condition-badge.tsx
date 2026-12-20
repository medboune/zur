import { Badge } from "@/components/ui/badge";
import { CONDITIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ConditionBadge({ conditionKey, className }: { conditionKey: string; className?: string }) {
  const c = CONDITIONS[conditionKey];
  // Listings show "Used" for both used grades; what was tested is stated in
  // the listing's own test section, never implied by the badge.
  const isUsed = conditionKey.startsWith("USED_");
  const tone =
    c?.tone === "positive" && !isUsed
      ? "border-primary/25 bg-primary/10 text-primary"
      : c?.tone === "caution"
        ? "border-amber-600/30 bg-amber-50 text-amber-800"
        : "border-border bg-muted text-foreground/80";
  return (
    <Badge variant="outline" className={cn("font-medium", tone, className)}>
      {isUsed ? "Used" : (c?.label ?? conditionKey)}
    </Badge>
  );
}
