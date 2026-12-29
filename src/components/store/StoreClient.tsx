"use client";

import React, { useState } from "react";
import { ShoppingBag, Plus, Minus, X, Heart } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  badge: string | null;
  image: string;
  description: string;
  inStock: boolean;
}

export function StoreClient({ products }: { products: Product[] }) {
  const [bag, setBag] = useState<{ product: Product; qty: number }[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const totalItems = bag.reduce((s, i) => s + i.qty, 0);
  const subtotal = bag.reduce((s, i) => s + i.product.price * i.qty, 0);

  function addToBag(product: Product) {
    setOrderPlaced(false);
    setBag((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setBagOpen(true);
  }

  function updateQty(id: string, delta: number) {
    setBag((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <SectionHeading
          eyebrow="Official Store"
          title="Merchandise, Vinyl & Resources"
          subtitle="Collector editions, luxury worship apparel, and devotionals."
        />
        <button
          onClick={() => setBagOpen(true)}
          className="inline-flex items-center gap-2.5 px-5 py-3 border border-[#D4AF37]/60 text-[#E8D08B] text-xs uppercase tracking-[0.2em] hover:bg-[#D4AF37] hover:text-[#09090B] transition shrink-0"
        >
          <ShoppingBag className="w-4 h-4" />
          Bag ({totalItems})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((item, i) => (
          <FadeIn
            key={item.id}
            delay={i * 0.06}
            className="bg-[#121216] gold-border flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                {item.badge && (
                  <span className="absolute top-3 left-3 text-[10px] uppercase tracking-[0.2em] bg-[#D4AF37] text-[#09090B] px-2.5 py-1 font-semibold">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
                  {item.category}
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#F5F2EB]">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs text-[#A19E95] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
            <div className="p-5 pt-0 flex items-center justify-between">
              <span className="text-lg font-medium text-[#E8D08B]">
                ${item.price.toFixed(2)}
              </span>
              <button
                onClick={() => addToBag(item)}
                disabled={!item.inStock}
                className="px-4 py-2 text-[11px] uppercase tracking-[0.18em] bg-[#D4AF37] text-[#09090B] font-semibold hover:bg-[#E8D08B] transition disabled:opacity-40"
              >
                {item.inStock ? "Add to Bag" : "Sold Out"}
              </button>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* Ministry Partnership / Giving */}
      <FadeIn className="mt-24 p-8 sm:p-12 bg-gradient-to-br from-[#16120B] to-[#121216] border border-[#D4AF37]/30">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]">
            <Heart className="w-3.5 h-3.5" />
            Ministry Partnership
          </p>
          <h2 className="mt-2 font-editorial text-4xl text-[#F5F2EB]">
            Sow Into Global Worship &amp; Missions
          </h2>
          <p className="mt-3 text-sm text-[#D5D1C8] leading-relaxed">
            Partner with AduragbemeeSings Ministries to fund free citywide
            worship nights, campus revivals, and live worship recordings across
            the nations.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Seed Partner", amount: "$25 / mo" },
            { label: "Worship Builder", amount: "$100 / mo" },
            { label: "Revival Patron", amount: "$250 / mo" },
          ].map((tier) => (
            <div
              key={tier.label}
              className="p-6 bg-[#09090B]/80 border border-white/10 hover:border-[#D4AF37]/60 transition"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[#A19E95]">
                {tier.label}
              </p>
              <p className="mt-2 font-editorial text-3xl text-[#E8D08B]">
                {tier.amount}
              </p>
              <a
                href="mailto:bookings@aduragbemeesings.com?subject=Ministry%20Partnership"
                className="mt-5 inline-block text-xs uppercase tracking-[0.2em] text-[#F5F2EB] hover:text-[#D4AF37] transition"
              >
                Become a Partner →
              </a>
            </div>
          ))}
        </div>
      </FadeIn>

      {/* Bag Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#121216] border-l border-[#D4AF37]/25 h-full flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="font-editorial text-2xl text-[#F5F2EB]">
                  Your Bag ({totalItems})
                </h3>
                <button
                  onClick={() => setBagOpen(false)}
                  className="text-[#A19E95] hover:text-[#F5F2EB]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {orderPlaced ? (
                <div className="py-12 text-center">
                  <p className="font-editorial text-3xl text-[#E8D08B]">
                    Order Inquiry Confirmed
                  </p>
                  <p className="mt-3 text-sm text-[#A19E95]">
                    Thank you! Our store fulfillment desk will follow up with
                    payment &amp; shipping details.
                  </p>
                </div>
              ) : bag.length === 0 ? (
                <p className="py-12 text-sm text-[#A19E95] text-center">
                  Your bag is currently empty.
                </p>
              ) : (
                <div className="mt-6 space-y-4">
                  {bag.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 pb-4 border-b border-white/5"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-14 h-14 object-cover border border-white/10"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#F5F2EB] truncate">
                          {product.title}
                        </p>
                        <p className="text-xs text-[#E8D08B]">
                          ${product.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(product.id, -1)}
                          className="p-1 border border-white/15 hover:border-[#D4AF37]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs w-5 text-center">{qty}</span>
                        <button
                          onClick={() => updateQty(product.id, 1)}
                          className="p-1 border border-white/15 hover:border-[#D4AF37]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {bag.length > 0 && !orderPlaced && (
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center justify-between text-sm mb-4">
                  <span className="text-[#A19E95]">Subtotal</span>
                  <span className="text-lg font-semibold text-[#E8D08B]">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setOrderPlaced(true);
                    setBag([]);
                  }}
                  className="w-full py-3.5 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.22em] font-semibold hover:bg-[#E8D08B] transition"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
