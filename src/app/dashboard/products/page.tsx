"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch, ApiRequestError } from "@/lib/apiClient";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  createdBy: string;
  createdAt: string;
}

interface ProductListResponse {
  items: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

const emptyForm = { name: "", description: "", price: "", quantity: "", category: "" };

export default function ProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<ProductListResponse["pagination"] | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  const loadProducts = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (search) params.set("search", search);
      const data = await apiFetch<ProductListResponse>(`/products?${params.toString()}`);
      setProducts(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setListError(err instanceof ApiRequestError ? err.message : "Failed to load products");
    } finally {
      setListLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (user) loadProducts();
  }, [user, loadProducts]);

  function updateField(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function startEdit(p: Product) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      quantity: String(p.quantity),
      category: p.category,
    });
    setFormError(null);
    setFieldErrors({});
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setFieldErrors({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      quantity: Number(form.quantity || 0),
      category: form.category || "general",
    };

    try {
      if (editingId) {
        await apiFetch(`/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Product updated");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Product created");
      }
      cancelEdit();
      loadProducts();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFormError(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setFormError("Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setNotice("Product deleted");
      loadProducts();
    } catch (err) {
      setListError(err instanceof ApiRequestError ? err.message : "Failed to delete product");
    }
  }

  if (authLoading || !user) return <p className="text-[#8a8880]">Loading...</p>;

  return (
    <div>
      <p className="label">Products</p>
      <h1 className="text-2xl font-display font-bold mt-1 mb-6">CRUD test client</h1>

      {notice && (
        <div className="mb-4 text-sm bg-[#e6f4ec] text-success border border-[#bfe3cc] rounded-lg px-3 py-2">
          {notice}
        </div>
      )}

      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        {/* List */}
        <div>
          <div className="flex gap-2 mb-4">
            <input
              className="field"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {listLoading && <p className="text-[#8a8880]">Loading products...</p>}
          {listError && <p className="text-danger text-sm mb-3">{listError}</p>}

          {!listLoading && products.length === 0 && (
            <p className="text-[#8a8880] text-sm">No products yet - add one on the right.</p>
          )}

          <div className="space-y-3">
            {products.map((p) => {
              const isOwner = p.createdBy === user.id;
              const canEdit = isOwner || user.role === "admin";
              return (
                <div key={p._id} className="card p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{p.name}</h3>
                        <span className="text-xs text-[#8a8880]">#{p.category}</span>
                      </div>
                      {p.description && (
                        <p className="text-sm text-[#5b5a54] mt-1">{p.description}</p>
                      )}
                      <p className="text-sm mt-2">
                        <strong>₹{p.price.toFixed(2)}</strong>
                        <span className="text-[#8a8880]"> · qty {p.quantity}</span>
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      {canEdit && (
                        <button onClick={() => startEdit(p)} className="btn btn-ghost text-xs px-3 py-1.5">
                          Edit
                        </button>
                      )}
                      {user.role === "admin" && (
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="btn btn-danger text-xs px-3 py-1.5"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center gap-3 mt-5 text-sm">
              <button
                className="btn btn-ghost text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="text-[#8a8880]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-ghost text-xs"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Create / edit form */}
        <div>
          <div className="card p-5">
            <h2 className="font-semibold mb-4">
              {editingId ? "Edit product" : "Add a product"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label">Name</label>
                <input className="field" value={form.name} onChange={updateField("name")} required />
                {fieldErrors.name?.map((m) => <p key={m} className="text-danger text-xs mt-1">{m}</p>)}
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  className="field"
                  rows={2}
                  value={form.description}
                  onChange={updateField("description")}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Price</label>
                  <input
                    className="field"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={updateField("price")}
                    required
                  />
                  {fieldErrors.price?.map((m) => <p key={m} className="text-danger text-xs mt-1">{m}</p>)}
                </div>
                <div>
                  <label className="label">Quantity</label>
                  <input
                    className="field"
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={updateField("quantity")}
                  />
                </div>
              </div>

              <div>
                <label className="label">Category</label>
                <input
                  className="field"
                  placeholder="general"
                  value={form.category}
                  onChange={updateField("category")}
                />
              </div>

              {formError && <p className="text-danger text-sm">{formError}</p>}

              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
                  {submitting ? "Saving..." : editingId ? "Save changes" : "Create product"}
                </button>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="btn btn-ghost">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
