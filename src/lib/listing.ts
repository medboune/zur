// Display helpers shared by the listing card, the listing page, SEO and
// llms.txt. Pure functions: safe to import anywhere.

/**
 * RFQ listings (conditionKey "RFQ") are parts quoted to order: condition,
 * testing and availability are confirmed in the quotation, so the template
 * shows neutral wording instead of a condition grade or default claims.
 * Every other listing keeps its existing behaviour.
 */
export const RFQ_CONDITION_KEY = "RFQ";
export const RFQ_CONDITION_LABEL = "Confirm on request";
export const RFQ_CONDITION_NOTE =
  "Specify your preferred condition when requesting a quote. The proposed condition will be stated in your quotation.";
export const RFQ_TESTING_NOTE =
  "Include any testing, inspection or documentation requirements with your request so they can be reviewed before quotation.";

export function isRfqListing(item: { conditionKey: string }): boolean {
  return item.conditionKey === RFQ_CONDITION_KEY;
}

/**
 * Listing name: "Manufacturer Model", or the model alone when no manufacturer
 * is recorded (compatible and unbranded parts).
 */
export function equipmentName(item: { manufacturer: string; model: string }): string {
  return [item.manufacturer.trim(), item.model.trim()].filter(Boolean).join(" ");
}
