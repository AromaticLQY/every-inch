export type CatalogVerification = 'unverified' | 'vendor_claim' | 'stale';
export interface CatalogModel {
  id: string; name: string; publisher: string | null; canonicalUrl: string | null;
  verification: CatalogVerification; sourceId: string | null; sourceUrl: string | null;
  checkedAt: string | null; revision: number;
}
export interface CatalogModelVersion {
  id: string; modelId: string; versionLabel: string; verification: CatalogVerification;
  sourceId: string | null; sourceUrl: string | null; checkedAt: string | null;
  releasedAt: string | null; notes: string; revision: number;
}
export interface CatalogPlan {
  id: string; productId: string; productVersionId: string; planKey: string; version: number;
  displayName: string | null; status: 'unresolved' | 'identified' | 'retired'; pricingText: string;
  amount: number | null; currency: string | null;
  billingPeriod: 'unknown' | 'month' | 'year' | 'usage' | 'one_time'; billingUnit: string | null;
  freeTier: string | null; sourceId: string | null; sourceUrl: string | null;
  checkedAt: string | null; validFrom: string | null; validTo: string | null;
}
export interface CatalogModelLink {
  modelVersionId: string | null; relation: 'unknown' | 'claimed' | 'confirmed';
  sourceId: string | null; sourceUrl: string | null; note: string;
}
export interface CatalogProductModels {
  productVersionId: string; version: number; links: CatalogModelLink[];
}
export type CatalogLinks = CatalogProductModels;
export interface CatalogAdminData {
  products: { id: string; name: string; versions: { id: string; version: string; createdAt: string }[] }[];
  sources: { id: string; name: string; url: string; allowHosts: string[] }[];
  models: CatalogModel[]; modelVersions: CatalogModelVersion[]; plans: CatalogPlan[]; links: CatalogProductModels[];
}
export interface PublicCatalogSource { id: string; name: string; url: string; }
export interface PublicProductFacts {
  productId: string; productVersionId: string; productVersionLabel: string;
  plans: {
    id: string; planKey: string; version: number; displayName: string | null;
    status: CatalogPlan['status']; pricingText: string; amount: number | null; currency: string | null;
    billingPeriod: CatalogPlan['billingPeriod']; billingUnit: string | null; freeTier: string | null;
    source: PublicCatalogSource | null; checkedAt: string | null; validFrom: string | null; validTo: string | null;
  }[];
  models: {
    relation: 'unknown' | 'claimed' | 'confirmed'; source: PublicCatalogSource | null; checkedAt: null;
    model: {
      id: string; name: string; publisher: string | null; versionId: string; versionLabel: string;
      verification: CatalogVerification; source: PublicCatalogSource | null; checkedAt: string | null; releasedAt: string | null;
    } | null;
  }[];
}
