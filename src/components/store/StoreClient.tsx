"use client";

import React, { useState } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  Heart,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";
import { useCurrency } from "@/context/CurrencyContext";
import { CurrencySelector } from "@/components/ui/CurrencySelector";
import { PartnershipModal } from "@/components/ui/PartnershipModal";
import { PhoneInput } from "@/components/ui/PhoneInput";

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

interface OrderReceipt {
  orderNumber: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  customerName: string;
  email: string;
}

const TAX_RATE = 0.075;
const FREE_SHIPPING_THRESHOLD = 100;

export function StoreClient({ products }: { products: Product[] }) {
  const { currency, formatPrice } = useCurrency();
  const [category, setCategory] = useState("ALL");
  const [bag, setBag] = useState<{ product: Product; qty: number }[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [step, setStep] = useState<"bag" | "checkout" | "receipt">("bag");
  const [shippingMethod, setShippingMethod] = useState<"STANDARD" | "EXPRESS">(
    "STANDARD"
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "PAYSTACK" | "BANK_TRANSFER" | "CARD_INTERNATIONAL"
  >("PAYSTACK");
  const [partnerModal, setPartnerModal] = useState<{
    open: boolean;
    tier: string;
    usd: number;
  }>({ open: false, tier: "Seed Partner", usd: 25 });

  const [checkoutForm, setCheckoutForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "",
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [checkoutError, setCheckoutError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const categories = ["ALL", "APPAREL", "MUSIC", "BOOKS"];
  const filtered =
    category === "ALL"
      ? products
      : products.filter((p) => p.category === category);

  const totalItems = bag.reduce((s, i) => s + i.qty, 0);
  const subtotal = Number(
    bag.reduce((s, i) => s + i.product.price * i.qty, 0).toFixed(2)
  );
  const shippingFee =
    bag.length === 0
      ? 0
      : shippingMethod === "EXPRESS"
      ? 28
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 12;
  const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
  const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));
  const remainingForFreeShipping = Math.max(
    0,
    Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2))
  );

  function addToBag(product: Product) {
    setReceipt(null);
    setStep("bag");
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

  function removeItem(id: string) {
    setBag((prev) => prev.filter((i) => i.product.id !== id));
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...checkoutForm,
          notes: `[${currency} · ${paymentMethod}]${
            checkoutForm.notes ? ` ${checkoutForm.notes}` : ""
          }`,
          shippingMethod,
          items: bag.map((i) => ({
            productId: i.product.id,
            quantity: i.qty,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setReceipt(data.order);
        setBag([]);
        setStep("receipt");
      } else {
        setFieldErrors(data.fieldErrors || {});
        setCheckoutError(data.error || "Please review your shipping details.");
      }
    } catch {
      setCheckoutError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pt-28 sm:pt-36 pb-24 sm:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
        <SectionHeading
          eyebrow="Official Store"
          title="Merchandise, Vinyl & Resources"
          subtitle="Collector editions, worship apparel, and devotionals supporting global ministry."
        />
        <div className="flex items-center gap-3 shrink-0">
          <CurrencySelector />
          <button
            onClick={() => {
              setStep(receipt ? "receipt" : "bag");
              setBagOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2.5 rounded-md px-5 py-2.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            Bag ({totalItems})
          </button>
        </div>
      </div>

      {/* Single-Row Scrollable Category Filter */}
      <div className="flex flex-nowrap overflow-x-auto gap-2 mb-10 border-b border-bone/12 pb-5 -mx-5 px-5 sm:mx-0 sm:px-0">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-md px-4 py-2 text-[11px] uppercase tracking-[0.22em] transition-colors cursor-pointer ${
              category === cat
                ? "bg-clementine text-ink font-semibold"
                : "bg-ink-surface text-bone-muted hover:text-bone border border-bone/12"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid or Clean Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-ink-surface border border-bone/12 p-8 sm:p-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-clementine">
            Official Store
          </p>
          <h2 className="mt-2 font-editorial text-3xl text-bone">
            Collector Editions Coming Soon
          </h2>
          <p className="mt-3 text-sm text-bone-muted max-w-md mx-auto leading-relaxed">
            New worship apparel, vinyl editions, and devotional books will
            appear here as they are released.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((item, i) => (
            <FadeIn
              key={item.id}
              delay={i * 0.05}
              className="rounded-xl bg-ink-surface border border-bone/12 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative aspect-square overflow-hidden bg-ink-deep">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  {item.badge && (
                    <span className="absolute top-3 left-3 rounded-md text-[10px] uppercase tracking-[0.2em] bg-clementine text-ink px-2.5 py-1 font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-clementine">
                    {item.category}
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl text-bone">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-xs text-bone-muted leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="p-5 pt-0 flex items-center justify-between gap-3">
                <span className="text-lg font-medium text-bone">
                  {formatPrice(item.price)}
                </span>
                <button
                  onClick={() => addToBag(item)}
                  disabled={!item.inStock}
                  className="rounded-md px-4 py-2 text-[11px] uppercase tracking-[0.18em] bg-clementine text-ink font-semibold hover:bg-glow transition disabled:opacity-40 cursor-pointer"
                >
                  {item.inStock ? "Add to Bag" : "Sold Out"}
                </button>
              </div>
            </FadeIn>
          ))}
        </div>
      )}

      {/* Ministry Partnership / Giving */}
      <FadeIn className="mt-20 rounded-xl p-7 sm:p-12 bg-linear-to-br from-ink-surface to-ink-deep border border-clementine/30">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-clementine">
            <Heart className="w-3.5 h-3.5 shrink-0" />
            Ministry Partnership
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-bone">
            Sow Into Global Worship &amp; Missions
          </h2>
          <p className="mt-3 text-sm text-bone/80 leading-relaxed">
            Partner with Aduragbemeee Ministries to fund free citywide worship
            nights, campus revivals, and live worship recordings across the
            nations.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "Seed Partner",
              desc: "Sow willingly toward monthly devotionals, prayer outreach, and studio worship sessions.",
            },
            {
              label: "Worship Builder",
              desc: "Support free-admission citywide worship nights and campus revival gatherings.",
            },
            {
              label: "Revival Patron",
              desc: "Stand with the ministry in funding live orchestral recordings and global missions.",
            },
          ].map((tier) => (
            <div
              key={tier.label}
              className="rounded-lg p-6 bg-ink-deep/80 border border-bone/12 hover:border-clementine/60 transition flex flex-col justify-between"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-clementine font-medium">
                  Partnership
                </p>
                <h3 className="mt-2 font-editorial text-2xl sm:text-3xl text-bone">
                  {tier.label}
                </h3>
                <p className="mt-2.5 text-xs text-bone-muted leading-relaxed">
                  {tier.desc}
                </p>
              </div>
              <button
                onClick={() =>
                  setPartnerModal({
                    open: true,
                    tier: tier.label,
                    usd: 0,
                  })
                }
                className="mt-6 w-full rounded-md border border-bone/20 py-2.5 text-xs uppercase tracking-[0.2em] text-bone hover:bg-clementine hover:border-clementine hover:text-ink transition cursor-pointer"
              >
                Become a Partner
              </button>
            </div>
          ))}
        </div>
      </FadeIn>

      <PartnershipModal
        open={partnerModal.open}
        onClose={() => setPartnerModal((p) => ({ ...p, open: false }))}
        initialTier={partnerModal.tier}
        initialUsdAmount={partnerModal.usd}
      />

      {/* Multi-Step Bag & Checkout Drawer */}
      {bagOpen && (
        <div
          onClick={() => setBagOpen(false)}
          className="fixed inset-0 z-50 bg-ink-deep/80 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-ink border-l border-bone/15 h-full flex flex-col justify-between overflow-y-auto"
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 bg-ink/95 backdrop-blur-md px-6 py-5 border-b border-bone/12 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {step === "checkout" && (
                  <button
                    onClick={() => setStep("bag")}
                    aria-label="Back to bag"
                    className="text-bone-muted hover:text-bone cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h3 className="font-editorial text-2xl text-bone">
                  {step === "bag"
                    ? `Your Bag (${totalItems})`
                    : step === "checkout"
                    ? "Shipping & Checkout"
                    : "Order Confirmed"}
                </h3>
              </div>
              <button
                onClick={() => setBagOpen(false)}
                aria-label="Close bag"
                className="text-bone-muted hover:text-bone cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 p-6">
              {step === "receipt" && receipt ? (
                <div className="py-8 text-center space-y-5">
                  <CheckCircle2 className="w-12 h-12 text-glow mx-auto" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] text-clementine">
                      Order Logged
                    </p>
                    <h4 className="mt-1 font-editorial text-3xl text-bone">
                      Thank You, {receipt.customerName}
                    </h4>
                    <p className="mt-2 text-xs text-bone-muted max-w-xs mx-auto">
                      Confirmation details have been recorded for{" "}
                      <strong className="text-bone">{receipt.email}</strong>.
                    </p>
                  </div>

                  <div className="rounded-md bg-ink-deep border border-clementine/40 py-3 px-5 inline-block font-mono text-base text-clementine tracking-widest">
                    {receipt.orderNumber}
                  </div>

                  <div className="rounded-lg bg-ink-surface border border-bone/12 p-5 text-xs space-y-2 text-left">
                    <div className="flex justify-between text-bone-muted">
                      <span>Subtotal</span>
                      <span>{formatPrice(receipt.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-bone-muted">
                      <span>Shipping</span>
                      <span>
                        {receipt.shippingFee === 0
                          ? "FREE"
                          : formatPrice(receipt.shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-bone-muted">
                      <span>VAT (7.5%)</span>
                      <span>{formatPrice(receipt.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-bone pt-2 border-t border-bone/10">
                      <span>Total</span>
                      <span>{formatPrice(receipt.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              ) : step === "checkout" ? (
                <form
                  id="store-checkout-form"
                  noValidate
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                      Full Name *
                    </label>
                    <input
                      value={checkoutForm.customerName}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          customerName: e.target.value,
                        })
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                    {fieldErrors.customerName?.[0] && (
                      <p className="mt-1 text-xs text-clementine">
                        {fieldErrors.customerName[0]}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={checkoutForm.email}
                        onChange={(e) =>
                          setCheckoutForm({
                            ...checkoutForm,
                            email: e.target.value,
                          })
                        }
                        className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                      />
                      {fieldErrors.email?.[0] && (
                        <p className="mt-1 text-xs text-clementine">
                          {fieldErrors.email[0]}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        Phone *
                      </label>
                      <PhoneInput
                        value={checkoutForm.phone}
                        onChange={(val) =>
                          setCheckoutForm({
                            ...checkoutForm,
                            phone: val,
                          })
                        }
                        hasError={Boolean(fieldErrors.phone?.length)}
                      />
                      {fieldErrors.phone?.[0] && (
                        <p className="mt-1 text-xs text-clementine">
                          {fieldErrors.phone[0]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                      Shipping Address *
                    </label>
                    <input
                      value={checkoutForm.address}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          address: e.target.value,
                        })
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                    {fieldErrors.address?.[0] && (
                      <p className="mt-1 text-xs text-clementine">
                        {fieldErrors.address[0]}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        City *
                      </label>
                      <input
                        value={checkoutForm.city}
                        onChange={(e) =>
                          setCheckoutForm({
                            ...checkoutForm,
                            city: e.target.value,
                          })
                        }
                        className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                      />
                      {fieldErrors.city?.[0] && (
                        <p className="mt-1 text-xs text-clementine">
                          {fieldErrors.city[0]}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                        Country *
                      </label>
                      <input
                        value={checkoutForm.country}
                        onChange={(e) =>
                          setCheckoutForm({
                            ...checkoutForm,
                            country: e.target.value,
                          })
                        }
                        className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                      />
                      {fieldErrors.country?.[0] && (
                        <p className="mt-1 text-xs text-clementine">
                          {fieldErrors.country[0]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                      Payment Method ({currency})
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as
                            | "PAYSTACK"
                            | "BANK_TRANSFER"
                            | "CARD_INTERNATIONAL"
                        )
                      }
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    >
                      <option value="PAYSTACK">
                        Paystack (NGN Cards / Transfer / USSD)
                      </option>
                      <option value="BANK_TRANSFER">
                        Direct Ministry Bank Transfer (NGN / USD)
                      </option>
                      <option value="CARD_INTERNATIONAL">
                        International Card (Visa / Mastercard / Apple Pay)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
                      Order Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={checkoutForm.notes}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Size preference or delivery instructions..."
                      className="w-full rounded-md bg-ink-deep border border-bone/15 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
                    />
                  </div>

                  {checkoutError && (
                    <p className="text-xs text-clementine">{checkoutError}</p>
                  )}
                </form>
              ) : bag.length === 0 ? (
                <p className="py-16 text-sm text-bone-muted text-center">
                  Your bag is currently empty.
                </p>
              ) : (
                <div className="space-y-5">
                  {/* Free Shipping Banner */}
                  <div className="rounded-md bg-ink-surface border border-bone/12 px-4 py-3 text-xs text-bone-muted flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-glow shrink-0" />
                    {remainingForFreeShipping === 0 ? (
                      <span className="text-bone">
                        You unlocked{" "}
                        <strong className="text-clementine">
                          Free Standard Shipping
                        </strong>
                        .
                      </span>
                    ) : (
                      <span>
                        Add{" "}
                        <strong className="text-bone">
                          {formatPrice(remainingForFreeShipping)}
                        </strong>{" "}
                        more for Free Standard Shipping.
                      </span>
                    )}
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-bone/10">
                    {bag.map(({ product, qty }) => (
                      <div
                        key={product.id}
                        className="py-4 flex items-center gap-4"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-16 h-16 rounded-md object-cover border border-bone/12 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-bone truncate">
                            {product.title}
                          </p>
                          <p className="text-xs text-bone-muted">
                            {formatPrice(product.price)} each
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              onClick={() => updateQty(product.id, -1)}
                              className="p-1 rounded border border-bone/15 hover:border-clementine cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs w-6 text-center tabular-nums">
                              {qty}
                            </span>
                            <button
                              onClick={() => updateQty(product.id, 1)}
                              className="p-1 rounded border border-bone/15 hover:border-clementine cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-medium text-bone">
                            {formatPrice(product.price * qty)}
                          </p>
                          <button
                            onClick={() => removeItem(product.id)}
                            aria-label="Remove item"
                            className="mt-2 text-bone-muted hover:text-clementine cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Method Selector */}
                  <div className="pt-2">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-bone-muted mb-2">
                      Shipping Method
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          {
                            id: "STANDARD",
                            label: "Standard",
                            price:
                              subtotal >= FREE_SHIPPING_THRESHOLD
                                ? "Free"
                                : formatPrice(12),
                          },
                          {
                            id: "EXPRESS",
                            label: "Express",
                            price: formatPrice(28),
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setShippingMethod(opt.id)}
                          className={`rounded-md px-3 py-2.5 text-xs border text-left transition cursor-pointer ${
                            shippingMethod === opt.id
                              ? "border-clementine bg-ink-surface text-bone"
                              : "border-bone/12 bg-ink-deep text-bone-muted"
                          }`}
                        >
                          <span className="block font-medium">{opt.label}</span>
                          <span className="text-[11px] text-clementine">
                            {opt.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Totals & Actions */}
            {bag.length > 0 && step !== "receipt" && (
              <div className="sticky bottom-0 bg-ink border-t border-bone/12 p-6 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-bone-muted">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-bone-muted">
                    <span>Shipping ({shippingMethod})</span>
                    <span>
                      {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-bone-muted">
                    <span>Estimated VAT (7.5%)</span>
                    <span>{formatPrice(taxAmount)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-bone pt-2 border-t border-bone/10">
                    <span>Total ({currency})</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                {step === "bag" ? (
                  <button
                    onClick={() => setStep("checkout")}
                    className="w-full rounded-md py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="store-checkout-form"
                    disabled={submitting}
                    className="w-full rounded-md py-3.5 bg-clementine text-ink text-xs uppercase tracking-[0.22em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? "Processing Order..."
                      : `Place Order · ${formatPrice(totalAmount)}`}
                  </button>
                )}

                <p className="text-[11px] text-bone-muted flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-glow shrink-0" />
                  Server-verified pricing &amp; secure order logging
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
