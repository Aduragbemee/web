"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  inStock: boolean;
}

export default function AdminStorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({
    title: "",
    category: "APPAREL",
    price: "45",
    description: "",
  });

  async function load() {
    const res = await fetch("/api/admin/store");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ title: "", category: "APPAREL", price: "45", description: "" });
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

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-clementine">
          E-Commerce
        </p>
        <h1 className="font-editorial text-4xl text-bone">
          Official Store Catalog
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-ink-surface gold-border p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Product Title"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        >
          <option value="APPAREL">APPAREL</option>
          <option value="MUSIC">MUSIC</option>
          <option value="BOOKS">BOOKS</option>
        </select>
        <input
          type="number"
          required
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          placeholder="Price (USD)"
          className="bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short description"
          className="md:col-span-2 bg-ink-deep border border-bone/12 px-4 py-2.5 text-sm text-bone"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </form>

      <div className="bg-ink-surface gold-border divide-y divide-bone/8">
        {products.map((p) => (
          <div
            key={p.id}
            className="p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs text-clementine">
                {p.category} · ${p.price.toFixed(2)}
              </p>
              <h2 className="font-editorial text-2xl text-bone">
                {p.title}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleStock(p)}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider border ${
                  p.inStock
                    ? "border-clementine/50 text-lemon"
                    : "border-bone/15 text-bone-muted"
                }`}
              >
                {p.inStock ? "In Stock" : "Sold Out"}
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                className="p-2 text-bone-muted hover:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
