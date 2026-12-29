import React from "react";
import { prisma } from "@/lib/prisma";
import { StoreClient } from "@/components/store/StoreClient";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  const products = await prisma.storeProduct.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <StoreClient products={products} />;
}
