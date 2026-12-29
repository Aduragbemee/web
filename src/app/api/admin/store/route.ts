import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const products = await prisma.storeProduct.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const product = await prisma.storeProduct.create({
    data: {
      title: body.title,
      category: body.category || "APPAREL",
      price: Number(body.price) || 0,
      badge: body.badge || null,
      image: body.image || "/images/merch-hoodie.svg",
      description: body.description || "",
      inStock: body.inStock !== false,
    },
  });

  await logAudit(session, "CREATE", "StoreProduct", `Added store product "${product.title}"`, product.id);
  revalidatePath("/");
  revalidatePath("/store");
  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const product = await prisma.storeProduct.update({
    where: { id: body.id },
    data: {
      inStock: body.inStock,
      price: body.price !== undefined ? Number(body.price) : undefined,
      title: body.title,
    },
  });

  await logAudit(session, "UPDATE", "StoreProduct", `Updated product "${product.title}"`, product.id);
  revalidatePath("/");
  revalidatePath("/store");
  return NextResponse.json({ product });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.storeProduct.delete({ where: { id } });
  await logAudit(session, "DELETE", "StoreProduct", `Removed product "${deleted.title}"`, id);
  revalidatePath("/");
  revalidatePath("/store");
  return NextResponse.json({ success: true });
}
