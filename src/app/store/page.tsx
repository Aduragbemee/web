import React from "react";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";
import { StoreClient } from "@/components/store/StoreClient";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  try {
    const coreRes = await coreApi.listProducts(1, 50);
    if (Array.isArray(coreRes.data) && coreRes.data.length > 0) {
      const mapped = coreRes.data.map((p) => ({
        id: p.id,
        title: p.title,
        category: (p.category || "APPAREL").toUpperCase(),
        price: p.price_cents / 100,
        badge: p.is_featured ? "Featured" : null,
        image: p.images?.[0] || "/images/placeholder-merch.jpg",
        description: p.description || "",
        inStock: p.inventory_count > 0,
      }));
      return <StoreClient products={mapped} />;
    }
  } catch {
    // Fallback to local Prisma below
  }

  const products = await prisma.storeProduct.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <StoreClient products={products} />;
}
