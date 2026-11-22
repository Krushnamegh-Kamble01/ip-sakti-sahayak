export const LEGAL_VERSION = "2026-11-22";

export interface LegalConfig {
  ownerName: string;
  contactEmail: string;
  supabaseRegion: string;
  courtCity: string;
}

export const LEGAL_CONFIG: LegalConfig = {
  ownerName: "KSK",
  contactEmail: "ksk.builds@gmail.com",
  supabaseRegion: "South Asia (Mumbai)",
  courtCity: "Pune",
};

/**
 * Returns the configured value, or "[to be added]" if empty or unconfigured.
 */
export function getLegalValue(val?: string | null): string {
  if (!val || val.trim() === "") {
    return "[to be added]";
  }
  return val.trim();
}

/**
 * Returns a list of field names that are currently empty.
 */
export function getEmptyLegalFields(config: LegalConfig = LEGAL_CONFIG): string[] {
  const emptyKeys: string[] = [];
  if (!config.ownerName?.trim()) emptyKeys.push("ownerName");
  if (!config.contactEmail?.trim()) emptyKeys.push("contactEmail");
  if (!config.supabaseRegion?.trim()) emptyKeys.push("supabaseRegion");
  if (!config.courtCity?.trim()) emptyKeys.push("courtCity");
  return emptyKeys;
}
