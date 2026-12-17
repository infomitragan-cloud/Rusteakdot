"use client";

import { useEffect, useState } from "react";
import { luxuryProducts, type ProductItem } from "@/lib/products-data";
import { rowToProduct, type ProductRow } from "@/lib/product-row";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function useProducts() {
  const [products, setProducts] = useState<ProductItem[]>(luxuryProducts);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;

    const loadProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (!cancelled && !error && data && data.length > 0) {
        setProducts((data as ProductRow[]).map(rowToProduct));
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return products;
}
