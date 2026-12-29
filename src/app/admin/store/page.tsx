"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload, Package } from "lucide-react";

interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  badge: string | null;
  image: string;
  inStock: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  city: string;
  country: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: { id: string; productTitle: string; quantity: number; lineTotal: number }[];
}

export default function AdminStorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "APPAREL",
    price: "45",
    badge: "",
    image: "/images/merch-hoodie.svg",
    description: "",
  });

  async function load() {
    const [pRes, oRes] = await Promise.all([
      fetch("/api/admin/store"),
      fetch("/api/admin/orders"),
    ]);
    if (pRes.ok) {
      const data = await pRes.json();
      setProducts(data.products || []);
    }
    if (oRes.ok) {
      const data = await oRes.json();
      setOrders(data.orders || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
      } else {
        setUploadError(data.error || "Upload failed");
      }
    } catch {
      setUploadError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        title: "",
        category: "APPAREL",
        price: "45",
        badge: "",
        image: "/images/merch-hoodie.svg",
        description: "",
      });
      load();
    }
  }

  async function toggleStock(p: Product) {
    await fetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, inStock: !p.inStock }),
    });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/store?id=${id}`, { method: "DELETE" });
    load();
  }

  async function updateOrderStatus(id: string, status: string) {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          E-Commerce &amp; Fulfillment
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Store Catalog &amp; Orders
        </h1>
      </div>

      {/* Add Product With Real Image Upload */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl bg-ink-surface gold-border p-6 space-y-4"
      >
        <p className="text-xs uppercase tracking-[0.22em] text-bone-muted">
          Add New Product
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Product Title"
            className="rounded-md bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-md bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
          >
            <option value="APPAREL">APPAREL</option>
            <option value="MUSIC">MUSIC</option>
            <option value="BOOKS">BOOKS</option>
          </select>
          <input
            type="number"
            step="0.01"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="Price (USD)"
            className="rounded-md bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
          />
          <input
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            placeholder="Badge (e.g. Limited Edition)"
            className="rounded-md bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
          />
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Product description"
            className="md:col-span-2 rounded-md bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
          />
        </div>

        {/* Image Upload Control + Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-bone/10">
          <div className="flex items-center gap-4">
            <img
              src={form.image}
              alt="Preview"
              className="w-14 h-14 rounded-md object-cover border border-bone/15 bg-ink-deep"
            />
            <div>
              <label className="inline-flex items-center gap-2 rounded-md border border-bone/20 px-4 py-2 text-xs text-bone hover:border-clementine cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? "Uploading..." : "Upload Product Photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {uploadError && (
                <p className="mt-1 text-xs text-clementine">{uploadError}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-2.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Publish Product
          </button>
        </div>
      </form>

      {/* Products List */}
      <div className="rounded-xl bg-ink-surface gold-border divide-y divide-bone/8">
        {products.length === 0 ? (
          <p className="p-6 text-xs text-bone-muted">
            No products in catalog yet. Upload your first product above.
          </p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-12 h-12 rounded-md object-cover border border-bone/12"
                />
                <div>
                  <p className="text-xs text-clementine">
                    {p.category} · ${p.price.toFixed(2)}
                  </p>
                  <h2 className="font-editorial text-2xl text-bone">
                    {p.title}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleStock(p)}
                  className={`rounded-md px-3 py-1.5 text-xs uppercase tracking-wider border cursor-pointer ${
                    p.inStock
                      ? "border-clementine/50 text-lemon"
                      : "border-bone/15 text-bone-muted"
                  }`}
                >
                  {p.inStock ? "In Stock" : "Sold Out"}
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-2 text-bone-muted hover:text-clementine cursor-pointer"
                  aria-label="Delete product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Customer Orders Management */}
      <div className="rounded-xl bg-ink-surface gold-border p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-clementine" />
          <h2 className="font-editorial text-2xl text-bone">
            Customer Orders ({orders.length})
          </h2>
        </div>

        {orders.length === 0 ? (
          <p className="text-xs text-bone-muted">
            No customer orders placed yet.
          </p>
        ) : (
          <div className="divide-y divide-bone/10">
            {orders.map((o) => (
              <div
                key={o.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-xs text-clementine">
                    {o.orderNumber} · ${o.totalAmount.toFixed(2)}
                  </p>
                  <p className="text-sm font-medium text-bone mt-0.5">
                    {o.customerName} ({o.email})
                  </p>
                  <p className="text-xs text-bone-muted">
                    {o.city}, {o.country} ·{" "}
                    {o.items
                      .map((i) => `${i.quantity}x ${i.productTitle}`)
                      .join(", ")}
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                  className="rounded-md bg-ink-deep border border-bone/15 px-3 py-1.5 text-xs text-bone"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
