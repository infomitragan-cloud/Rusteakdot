import type { ProductItem } from "@/lib/products-data";

export interface ProductRow {
  id: string;
  name: string;
  category: "home" | "office" | "customized";
  subcategory: string | null;
  category_label: string;
  price_num: number;
  original_price_num: number | null;
  badge: string | null;
  rating: number;
  reviews_count: number;
  wood_type: string;
  materials: string;
  dimensions: string;
  lead_time: string;
  image: string;
  swatches: unknown;
  description: string;
  features: unknown;
  sort_order: number;
}

export function formatINR(value: number): string {
  return `₹ ${new Intl.NumberFormat("en-IN").format(value)}`;
}

function parsePriceNumber(value?: string | null): number | undefined {
  if (!value) return undefined;
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return undefined;
  const number = Number(digits);
  return Number.isFinite(number) ? number : undefined;
}

export function rowToProduct(row: ProductRow): ProductItem {
  const priceNum = Number(row.price_num ?? 0);
  const originalPriceNum =
    row.original_price_num === null || row.original_price_num === undefined
      ? undefined
      : Number(row.original_price_num);

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory ?? undefined,
    categoryLabel: row.category_label,
    price: formatINR(priceNum),
    originalPrice:
      typeof originalPriceNum === "number" && Number.isFinite(originalPriceNum)
        ? formatINR(originalPriceNum)
        : undefined,
    priceNum,
    badge: row.badge ?? undefined,
    rating: Number(row.rating ?? 0),
    reviewsCount: Number(row.reviews_count ?? 0),
    woodType: row.wood_type ?? "",
    materials: row.materials ?? "",
    dimensions: row.dimensions ?? "",
    leadTime: row.lead_time ?? "",
    image: row.image ?? "",
    swatches: Array.isArray(row.swatches)
      ? (row.swatches as ProductItem["swatches"])
      : [],
    description: row.description ?? "",
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
  };
}

export function productToRow(product: ProductItem, sortOrder: number): ProductRow {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    subcategory: product.subcategory ?? null,
    category_label: product.categoryLabel,
    price_num: product.priceNum,
    original_price_num: parsePriceNumber(product.originalPrice) ?? null,
    badge: product.badge ?? null,
    rating: product.rating,
    reviews_count: product.reviewsCount,
    wood_type: product.woodType,
    materials: product.materials,
    dimensions: product.dimensions,
    lead_time: product.leadTime,
    image: product.image,
    swatches: product.swatches,
    description: product.description,
    features: product.features,
    sort_order: sortOrder,
  };
}
