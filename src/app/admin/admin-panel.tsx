"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { formatINR, productToRow, type ProductRow } from "@/lib/product-row";
import { luxuryProducts } from "@/lib/products-data";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

const inputClass =
  "w-full rounded-sm border border-hairline bg-white px-3 py-2 text-xs text-ink focus:border-gold-dark focus:outline-none";
const textareaClass =
  "w-full rounded-sm border border-hairline bg-white px-3 py-2 text-xs leading-relaxed text-ink focus:border-gold-dark focus:outline-none";

function createEmptyProduct(sortOrder: number): ProductRow {
  return {
    id: "",
    name: "",
    category: "home",
    subcategory: null,
    category_label: "Sofas & Couches",
    price_num: 0,
    original_price_num: null,
    badge: null,
    rating: 4.8,
    reviews_count: 0,
    wood_type: "",
    materials: "",
    dimensions: "",
    lead_time: "",
    image: "",
    swatches: [],
    description: "",
    features: [],
    sort_order: sortOrder,
  };
}

function cleanOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function AdminPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [rows, setRows] = useState<ProductRow[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newProduct, setNewProduct] = useState<ProductRow>(() =>
    createEmptyProduct(0),
  );
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [addFormKey, setAddFormKey] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProducts = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error: fetchError } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (fetchError) {
      setError(`Could not load products: ${fetchError.message}`);
    } else {
      setRows((data ?? []) as ProductRow[]);
    }
    setProductsLoading(false);
  };

  const refreshProducts = async () => {
    setProductsLoading(true);
    await fetchProducts();
  };

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const loadProducts = async () => {
      const { data, error: fetchError } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (cancelled) return;

      if (fetchError) {
        setError(`Could not load products: ${fetchError.message}`);
      } else {
        setRows((data ?? []) as ProductRow[]);
      }
      setProductsLoading(false);
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesCategory =
        categoryFilter === "all" || row.category === categoryFilter;
      const matchesQuery =
        !query ||
        row.name.toLowerCase().includes(query) ||
        row.category_label.toLowerCase().includes(query) ||
        row.id.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [categoryFilter, rows, search]);

  const updateLocalRow = (id: string, patch: Partial<ProductRow>) => {
    setRows((previous) =>
      previous.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  };

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setAuthBusy(true);
    setAuthError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) setAuthError(signInError.message);
    setAuthBusy(false);
  };

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setRows([]);
    setNotice("");
    setError("");
  };

  const uploadImageFile = async (
    productId: string,
    file: File,
  ): Promise<{ url?: string; error?: string }> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { error: "Supabase is not configured." };

    if (!file.type.startsWith("image/")) {
      return { error: "Please choose an image file." };
    }
    if (file.size > 8 * 1024 * 1024) {
      return { error: "Image must be smaller than 8 MB." };
    }

    const rawExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const extension = rawExtension.replace(/[^a-z0-9]/g, "") || "jpg";
    const filePath = `products/${productId}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) {
      return { error: `Image upload failed: ${uploadError.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return { url: publicUrlData.publicUrl };
  };

  const buildPayload = (row: ProductRow) => ({
    name: row.name.trim(),
    category: row.category,
    subcategory: cleanOptionalText(row.subcategory),
    category_label: row.category_label.trim(),
    price_num: Math.max(0, Math.round(Number(row.price_num) || 0)),
    original_price_num:
      row.original_price_num === null ||
      String(row.original_price_num).trim() === ""
        ? null
        : Math.max(0, Math.round(Number(row.original_price_num) || 0)),
    badge: cleanOptionalText(row.badge),
    rating: Math.min(5, Math.max(0, Number(row.rating) || 0)),
    reviews_count: Math.max(0, Math.round(Number(row.reviews_count) || 0)),
    wood_type: row.wood_type.trim(),
    materials: row.materials.trim(),
    dimensions: row.dimensions.trim(),
    lead_time: row.lead_time.trim(),
    description: row.description.trim(),
    features: Array.isArray(row.features)
      ? row.features.map((feature) => String(feature).trim()).filter(Boolean)
      : [],
  });

  const handleSave = async (row: ProductRow) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    if (!row.name.trim() || !row.category_label.trim()) {
      setError("Product name and category label are required.");
      return;
    }

    setSavingId(row.id);
    setNotice("");
    setError("");

    const payload = buildPayload(row);
    const { error: updateError } = await supabase
      .from("products")
      .update(payload)
      .eq("id", row.id);

    if (updateError) {
      setError(`Could not save ${row.name}: ${updateError.message}`);
    } else {
      updateLocalRow(row.id, payload);
      setNotice(`Saved ${row.name}.`);
    }
    setSavingId(null);
  };

  const handleImageUpload = async (row: ProductRow, file: File) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setUploadingId(row.id);
    setNotice("");
    setError("");

    const uploaded = await uploadImageFile(row.id, file);
    if (!uploaded.url) {
      setError(uploaded.error || "Image upload failed.");
      setUploadingId(null);
      return;
    }

    const { error: updateError } = await supabase
      .from("products")
      .update({ image: uploaded.url })
      .eq("id", row.id);

    if (updateError) {
      setError(
        `Image uploaded, but could not update product: ${updateError.message}`,
      );
    } else {
      updateLocalRow(row.id, { image: uploaded.url });
      setNotice(`Image updated for ${row.name}.`);
    }
    setUploadingId(null);
  };

  const handleDelete = async (row: ProductRow) => {
    if (
      !window.confirm(
        `Delete "${row.name}" from the catalog? This cannot be undone.`,
      )
    ) {
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setDeletingId(row.id);
    setNotice("");
    setError("");

    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", row.id);

    if (deleteError) {
      setError(`Could not delete ${row.name}: ${deleteError.message}`);
    } else {
      setRows((previous) => previous.filter((item) => item.id !== row.id));
      setNotice(`Deleted ${row.name}.`);
    }
    setDeletingId(null);
  };

  const handleCreateProduct = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const id = newProduct.id.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
      setError(
        "Product ID must use lowercase letters, numbers, and hyphens only.",
      );
      return;
    }
    if (!newProduct.name.trim() || !newProduct.category_label.trim()) {
      setError("Product name and category label are required.");
      return;
    }
    if (rows.some((row) => row.id === id)) {
      setError(`A product with ID "${id}" already exists.`);
      return;
    }

    setCreating(true);
    setNotice("");
    setError("");

    let imageUrl = newProduct.image;
    if (newImageFile) {
      const uploaded = await uploadImageFile(id, newImageFile);
      if (!uploaded.url) {
        setError(uploaded.error || "Image upload failed.");
        setCreating(false);
        return;
      }
      imageUrl = uploaded.url;
    }

    const rowToInsert: ProductRow = {
      ...newProduct,
      ...buildPayload(newProduct),
      id,
      image: imageUrl,
      swatches: Array.isArray(newProduct.swatches) ? newProduct.swatches : [],
      sort_order: Math.max(0, Math.round(Number(newProduct.sort_order) || 0)),
    };

    const { error: insertError } = await supabase
      .from("products")
      .insert(rowToInsert);

    if (insertError) {
      setError(`Could not create product: ${insertError.message}`);
    } else {
      setNotice(`Created ${rowToInsert.name}.`);
      setNewProduct(createEmptyProduct(rows.length + 1));
      setNewImageFile(null);
      setAddFormKey((key) => key + 1);
      setShowAddForm(false);
      await refreshProducts();
    }
    setCreating(false);
  };

  const handleImportStarterCatalog = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setImporting(true);
    setNotice("");
    setError("");

    const starterRows = luxuryProducts.map((product, index) =>
      productToRow(product, index),
    );
    const { error: importError } = await supabase
      .from("products")
      .upsert(starterRows, { onConflict: "id" });

    if (importError) {
      setError(`Could not import starter catalog: ${importError.message}`);
    } else {
      setNotice(`Imported ${starterRows.length} starter products.`);
      await refreshProducts();
    }
    setImporting(false);
  };

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen bg-[#faf9f6] px-5 py-16 text-ink sm:px-8">
        <div className="mx-auto max-w-2xl rounded-sm border border-hairline bg-white p-7 shadow-xs sm:p-10">
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold-dark">
            RUSTEAK DOT Admin
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold sm:text-3xl">
            Connect Supabase to enable the admin panel
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            The admin panel is ready, but Supabase environment variables are not
            configured yet.
          </p>
          <ol className="mt-6 space-y-3 text-sm leading-relaxed text-ink-muted">
            <li>
              <strong className="text-ink">1.</strong> Create a project at
              supabase.com and open{" "}
              <strong className="text-ink">Project Settings → API</strong>.
            </li>
            <li>
              <strong className="text-ink">2.</strong> Copy{" "}
              <code className="rounded bg-[#f3efe7] px-1.5 py-0.5 text-xs">
                .env.local.example
              </code>{" "}
              to{" "}
              <code className="rounded bg-[#f3efe7] px-1.5 py-0.5 text-xs">
                .env.local
              </code>{" "}
              and add{" "}
              <code className="rounded bg-[#f3efe7] px-1.5 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="rounded bg-[#f3efe7] px-1.5 py-0.5 text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>
              .
            </li>
            <li>
              <strong className="text-ink">3.</strong> Run{" "}
              <code className="rounded bg-[#f3efe7] px-1.5 py-0.5 text-xs">
                supabase/schema.sql
              </code>{" "}
              in Supabase Dashboard → SQL Editor.
            </li>
            <li>
              <strong className="text-ink">4.</strong> Create an admin user in
              Supabase Dashboard → Authentication → Users.
            </li>
            <li>
              <strong className="text-ink">5.</strong> Restart the dev server
              and reload this page.
            </li>
          </ol>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:border-gold-dark hover:text-gold-dark"
          >
            <span>←</span>
            <span>Back to website</span>
          </Link>
        </div>
      </main>
    );
  }

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] text-sm text-ink-muted">
        Checking admin session…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#faf9f6] px-5 py-16 text-ink sm:px-8">
        <div className="mx-auto max-w-md rounded-sm border border-hairline bg-white p-7 shadow-xs sm:p-9">
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold-dark">
            RUSTEAK DOT
          </span>
          <h1 className="mt-2 font-heading text-2xl font-bold">Admin Login</h1>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Sign in with your Supabase admin account to manage products.
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </div>
            {authError && (
              <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="btn-explore w-full justify-center !py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{authBusy ? "Signing in…" : "Sign in"}</span>
              {!authBusy && <span>→</span>}
            </button>
          </form>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-gold-dark"
          >
            <span>←</span>
            <span>Back to website</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-16 text-ink">
      <header className="sticky top-0 z-40 border-b border-hairline bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-gold-dark">
              RUSTEAK DOT
            </p>
            <h1 className="font-heading text-xl font-bold">Product Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-hairline px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted hover:border-gold-dark hover:text-gold-dark"
            >
              View website ↗
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-full border border-hairline px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted hover:border-gold-dark hover:text-gold-dark"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1480px] px-5 pt-8 sm:px-8">
        <div className="flex flex-col gap-4 rounded-sm border border-hairline bg-white p-5 shadow-xs lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs text-ink-muted">
              Signed in as <strong className="text-ink">{user.email}</strong>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Full product authority: add products, upload images, edit prices,
              descriptions, names, categories, specifications, and features.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products…"
              className="min-w-[180px] rounded-full border border-hairline bg-white px-4 py-2 text-xs text-ink focus:border-gold-dark focus:outline-none"
            />
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter products by category"
              className="rounded-full border border-hairline bg-white px-3 py-2 text-xs font-medium text-ink focus:border-gold-dark focus:outline-none"
            >
              <option value="all">All categories</option>
              <option value="home">Home Furniture</option>
              <option value="office">Office Furniture</option>
              <option value="customized">Customized Furniture</option>
            </select>
            <button
              type="button"
              onClick={() => void refreshProducts()}
              disabled={productsLoading}
              className="rounded-full border border-hairline px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted hover:border-gold-dark hover:text-gold-dark disabled:opacity-60"
            >
              {productsLoading ? "Refreshing…" : "Refresh"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddForm((visible) => !visible);
                setNewProduct(createEmptyProduct(rows.length + 1));
                setNewImageFile(null);
                setAddFormKey((key) => key + 1);
              }}
              className="rounded-full bg-[#181714] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-gold-dark"
            >
              {showAddForm ? "Close add form" : "+ Add new product"}
            </button>
          </div>
        </div>

        {notice && (
          <p className="mt-4 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {notice}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </p>
        )}

        {showAddForm && (
          <form
            key={addFormKey}
            onSubmit={(event) => void handleCreateProduct(event)}
            className="mt-6 rounded-sm border border-gold/40 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl font-bold">
                  Add new product
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Create a new catalog item with its own image and full details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Product ID (slug) *
                </label>
                <input
                  type="text"
                  required
                  value={newProduct.id}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      id: event.target.value,
                    }))
                  }
                  placeholder="e.g. royal-teak-sofa"
                  className={inputClass}
                />
                <p className="mt-1 text-[10px] text-ink-faint">
                  Lowercase letters, numbers, and hyphens only.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Product name *
                </label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Category *
                </label>
                <select
                  value={newProduct.category}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      category: event.target.value as ProductRow["category"],
                    }))
                  }
                  className={inputClass}
                >
                  <option value="home">Home Furniture</option>
                  <option value="office">Office Furniture</option>
                  <option value="customized">Customized Furniture</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Category label *
                </label>
                <input
                  type="text"
                  required
                  value={newProduct.category_label}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      category_label: event.target.value,
                    }))
                  }
                  placeholder="e.g. Sofas & Couches"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Subcategory ID
                </label>
                <input
                  type="text"
                  value={newProduct.subcategory ?? ""}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      subcategory: event.target.value,
                    }))
                  }
                  placeholder="e.g. sofas-couches"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Sort order
                </label>
                <input
                  type="number"
                  value={newProduct.sort_order}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      sort_order: Number(event.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newProduct.price_num}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      price_num: Number(event.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Original price (₹) — optional
                </label>
                <input
                  type="number"
                  min={0}
                  value={newProduct.original_price_num ?? ""}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      original_price_num:
                        event.target.value === ""
                          ? null
                          : Number(event.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Badge — optional
                </label>
                <input
                  type="text"
                  value={newProduct.badge ?? ""}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      badge: event.target.value,
                    }))
                  }
                  placeholder="e.g. Flagship, New"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Rating
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={newProduct.rating}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      rating: Number(event.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Reviews count
                </label>
                <input
                  type="number"
                  min={0}
                  value={newProduct.reviews_count}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      reviews_count: Number(event.target.value) || 0,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Wood type
                </label>
                <input
                  type="text"
                  value={newProduct.wood_type}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      wood_type: event.target.value,
                    }))
                  }
                  placeholder="e.g. Solid Teak"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Materials
                </label>
                <input
                  type="text"
                  value={newProduct.materials}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      materials: event.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Dimensions
                </label>
                <input
                  type="text"
                  value={newProduct.dimensions}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      dimensions: event.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Lead time
                </label>
                <input
                  type="text"
                  value={newProduct.lead_time}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      lead_time: event.target.value,
                    }))
                  }
                  placeholder="e.g. 3–4 Weeks"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={newProduct.description}
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                  Features — one per line
                </label>
                <textarea
                  rows={4}
                  value={
                    Array.isArray(newProduct.features)
                      ? newProduct.features.join("\n")
                      : ""
                  }
                  onChange={(event) =>
                    setNewProduct((previous) => ({
                      ...previous,
                      features: event.target.value.split("\n"),
                    }))
                  }
                  className={textareaClass}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                Product image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setNewImageFile(event.target.files?.[0] ?? null)
                }
                className="block w-full max-w-md text-xs text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-[#181714] file:px-4 file:py-2 file:text-[10px] file:font-semibold file:uppercase file:tracking-wider file:text-white hover:file:bg-gold-dark"
              />
              {newImageFile && (
                <p className="mt-1 text-[10px] text-ink-muted">
                  Selected: {newImageFile.name}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-full border border-hairline px-5 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-muted hover:border-gold-dark hover:text-gold-dark"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-full bg-[#181714] px-5 py-2 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? "Creating…" : "Create product"}
              </button>
            </div>
          </form>
        )}

        {rows.length === 0 && !productsLoading ? (
          <div className="mt-8 rounded-sm border border-dashed border-gold/50 bg-white p-8 text-center">
            <h2 className="font-heading text-xl font-bold">
              Your product table is empty
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-ink-muted">
              Import the starter catalog first, or use{" "}
              <strong className="text-ink">+ Add new product</strong> to create
              your own.
            </p>
            <button
              type="button"
              onClick={() => void handleImportStarterCatalog()}
              disabled={importing}
              className="btn-explore mt-5 !py-2.5 !px-6 text-xs disabled:opacity-60"
            >
              <span>
                {importing
                  ? "Importing…"
                  : `Import ${luxuryProducts.length} starter products`}
              </span>
              {!importing && <span>→</span>}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-ink-muted">
              Showing <strong className="text-ink">{visibleRows.length}</strong>{" "}
              of <strong className="text-ink">{rows.length}</strong> products
            </p>

            {visibleRows.map((row) => (
              <div
                key={row.id}
                className="grid overflow-hidden rounded-sm border border-hairline bg-white shadow-xs md:grid-cols-[190px_1fr]"
              >
                <div className="relative min-h-[190px] bg-[#f6f2ea]">
                  {row.image ? (
                    <Image
                      src={row.image}
                      alt={row.name}
                      fill
                      unoptimized
                      sizes="190px"
                      className="object-contain p-3"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-wider text-ink-faint">
                      No image
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                        {row.category_label}
                      </p>
                      <h2 className="mt-1 font-heading text-lg font-bold">
                        {row.name}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#f3efe7] px-2.5 py-1 text-[10px] text-ink-muted">
                      {formatINR(Number(row.price_num) || 0)}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={row.price_num}
                        onChange={(event) =>
                          updateLocalRow(row.id, {
                            price_num: Number(event.target.value) || 0,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                        Original price (₹) — optional
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={row.original_price_num ?? ""}
                        onChange={(event) =>
                          updateLocalRow(row.id, {
                            original_price_num:
                              event.target.value === ""
                                ? null
                                : Number(event.target.value) || 0,
                          })
                        }
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                        Badge — optional
                      </label>
                      <input
                        type="text"
                        value={row.badge ?? ""}
                        onChange={(event) =>
                          updateLocalRow(row.id, {
                            badge: event.target.value,
                          })
                        }
                        placeholder="e.g. Flagship, New"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={row.description}
                      onChange={(event) =>
                        updateLocalRow(row.id, {
                          description: event.target.value,
                        })
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="mt-4">
                    <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                      Product image
                    </label>
                    <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-sm border border-gold/50 bg-[#faf7f1] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-gold-dark hover:border-gold-dark sm:w-auto">
                      {uploadingId === row.id
                        ? "Uploading…"
                        : "Upload new image"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingId === row.id}
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          if (file) void handleImageUpload(row, file);
                        }}
                      />
                    </label>
                  </div>

                  <details className="mt-4 rounded-sm border border-hairline bg-[#fbfaf7] p-4">
                    <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                      Edit name, category & full details
                    </summary>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Product name
                        </label>
                        <input
                          type="text"
                          value={row.name}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              name: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Category
                        </label>
                        <select
                          value={row.category}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              category: event.target
                                .value as ProductRow["category"],
                            })
                          }
                          className={inputClass}
                        >
                          <option value="home">Home Furniture</option>
                          <option value="office">Office Furniture</option>
                          <option value="customized">
                            Customized Furniture
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Category label
                        </label>
                        <input
                          type="text"
                          value={row.category_label}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              category_label: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Subcategory ID
                        </label>
                        <input
                          type="text"
                          value={row.subcategory ?? ""}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              subcategory: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Rating
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={5}
                          step={0.1}
                          value={row.rating}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              rating: Number(event.target.value) || 0,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Reviews count
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={row.reviews_count}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              reviews_count: Number(event.target.value) || 0,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Wood type
                        </label>
                        <input
                          type="text"
                          value={row.wood_type}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              wood_type: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Materials
                        </label>
                        <input
                          type="text"
                          value={row.materials}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              materials: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Dimensions
                        </label>
                        <input
                          type="text"
                          value={row.dimensions}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              dimensions: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                          Lead time
                        </label>
                        <input
                          type="text"
                          value={row.lead_time}
                          onChange={(event) =>
                            updateLocalRow(row.id, {
                              lead_time: event.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-ink-muted">
                        Features — one per line
                      </label>
                      <textarea
                        rows={4}
                        value={
                          Array.isArray(row.features)
                            ? row.features.join("\n")
                            : ""
                        }
                        onChange={(event) =>
                          updateLocalRow(row.id, {
                            features: event.target.value.split("\n"),
                          })
                        }
                        className={textareaClass}
                      />
                    </div>
                  </details>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                    <p className="text-[10px] text-ink-faint">
                      ID: <code>{row.id}</code>
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleDelete(row)}
                        disabled={deletingId === row.id}
                        className="rounded-full border border-red-200 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-red-600 hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deletingId === row.id ? "Deleting…" : "Delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSave(row)}
                        disabled={savingId === row.id}
                        className="rounded-full bg-[#181714] px-5 py-2 text-[10px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingId === row.id ? "Saving…" : "Save changes"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
