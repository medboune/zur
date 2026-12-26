import { Badge } from "@/components/ui/badge";
import { CONDITIONS } from "@/lib/site";
import { RFQ_CONDITION_KEY, RFQ_CONDITION_LABEL } from "@/lib/listing";
import { cn } from "@/lib/utils";

export function ConditionBadge({ conditionKey, className }: { conditionKey: string; className?: string }) {
  const c = CONDITIONS[conditionKey];
  // RFQ listings carry no condition grade: the quotation states it.
  const isRfq = conditionKey === RFQ_CONDITION_KEY;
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
      {isRfq ? RFQ_CONDITION_LABEL : isUsed ? "Used" : (c?.label ?? conditionKey)}
    </Badge>
  );
}
