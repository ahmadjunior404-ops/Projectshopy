import { useState } from 'react'
import { FiEdit2, FiPackage, FiPlus, FiTrash2, FiUploadCloud, FiX } from 'react-icons/fi'
import { apiFetch } from '../../lib/api'
import { formatNaira } from '../../utils/currency'
import { LoadingSpinner } from '../LoadingSpinner'

const EMPTY_FORM = {
  name: '',
  brand: '',
  sku: '',
  category_id: '',
  price: '',
  stock: '0',
  description: '',
  image_url: '',
  specsText: '{}',
  is_featured: false,
  is_active: true,
}

export function AdminProductsTab({ products, categories, onRefresh }) {
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const openCreate = () => {
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    })
    setFeedback({ type: '', message: '' })
    setShowForm(true)
  }

  const openEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      sku: product.sku || '',
      category_id: product.category?.id ? String(product.category.id) : '',
      price: String(product.price || ''),
      stock: String(product.stock ?? 0),
      description: product.description || '',
      image_url: product.image_url || '',
      specsText: JSON.stringify(product.specs || {}, null, 2),
      is_featured: Boolean(product.is_featured),
      is_active: Boolean(product.is_active),
    })
    setFeedback({ type: '', message: '' })
    setShowForm(true)
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setFeedback({ type: '', message: '' })
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const data = await apiFetch('/api/uploads/', {
        method: 'POST',
        auth: true,
        body: formData,
      })
      setForm((prev) => ({ ...prev, image_url: data.image_url }))
      setFeedback({ type: 'success', message: 'Image uploaded to Cloudinary successfully.' })
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Image upload failed.' })
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback({ type: '', message: '' })

    let parsedSpecs = {}
    if (form.specsText.trim()) {
      try {
        parsedSpecs = JSON.parse(form.specsText)
      } catch {
        setFeedback({ type: 'error', message: 'Specs must be valid JSON (e.g. {"RAM": "16GB"}).'})
        return
      }
    }

    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        sku: form.sku.trim(),
        category_id: Number(form.category_id),
        price: form.price,
        stock: Number(form.stock),
        description: form.description.trim(),
        image_url: form.image_url.trim(),
        specs: parsedSpecs,
        is_featured: form.is_featured,
        is_active: form.is_active,
      }

      if (editingId) {
        await apiFetch(`/api/products/${editingId}/`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify(payload),
        })
        setFeedback({ type: 'success', message: 'Product updated successfully.' })
      } else {
        await apiFetch('/api/products/', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        })
        setFeedback({ type: 'success', message: 'Product created successfully.' })
      }

      setShowForm(false)
      await onRefresh()
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not save product.' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    setFeedback({ type: '', message: '' })
    setDeletingId(product.id)
    try {
      const res = await apiFetch(`/api/products/${product.id}/`, {
        method: 'DELETE',
        auth: true,
      })
      setFeedback({
        type: 'success',
        message: res.archived
          ? res.detail
          : 'Product deleted successfully.',
      })
      await onRefresh()
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not delete product.' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Product Inventory</h2>
          <p className="text-xs text-slate-500">
            Create, edit, upload Cloudinary images, and manage gadget stock.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-700"
        >
          <FiPlus className="h-4 w-4" aria-hidden="true" />
          New Product
        </button>
      </div>

      {feedback.message && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? 'Edit Product' : 'Create New Product'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close product form"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700">
                Name
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-brand" className="block text-xs font-semibold text-slate-700">
                Brand
              </label>
              <input
                id="prod-brand"
                type="text"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-sku" className="block text-xs font-semibold text-slate-700">
                SKU
              </label>
              <input
                id="prod-sku"
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-category" className="block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                id="prod-category"
                required
                value={form.category_id}
                onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700">
                Price (NGN)
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min="1"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-700">
                Stock Quantity
              </label>
              <input
                id="prod-stock"
                type="number"
                required
                min="0"
                value={form.stock}
                onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="prod-description" className="block text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="prod-description"
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-specs" className="block text-xs font-semibold text-slate-700">
                Specs (JSON object)
              </label>
              <textarea
                id="prod-specs"
                rows={4}
                value={form.specsText}
                onChange={(e) => setForm((p) => ({ ...p, specsText: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label htmlFor="prod-image-url" className="block text-xs font-semibold text-slate-700">
              Product Image (Cloudinary Upload or URL)
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                {uploading ? (
                  <LoadingSpinner size="sm" tone="inverse" label="Uploading..." />
                ) : (
                  <>
                    <FiUploadCloud className="h-4 w-4" aria-hidden="true" />
                    Upload to Cloudinary
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>

              <input
                id="prod-image-url"
                type="text"
                placeholder="https://res.cloudinary.com/..."
                value={form.image_url}
                onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                className="min-w-[240px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />

              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="h-12 w-16 rounded-lg border border-slate-200 bg-slate-900 object-cover"
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-5 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                />
                <span>Active</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-80"
              >
                {saving ? (
                  <LoadingSpinner size="sm" tone="inverse" label="Saving..." />
                ) : (
                  'Save Product'
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/70">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-100">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <FiPackage className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">
                        {product.brand} · {product.sku}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {product.category?.name}
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {formatNaira(product.price)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      product.stock <= 0
                        ? 'bg-rose-100 text-rose-700'
                        : product.stock <= 5
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      product.is_active
                        ? 'bg-cyan-50 text-cyan-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {product.is_active ? 'Active' : 'Archived'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      aria-label={`Edit ${product.name}`}
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === product.id}
                      onClick={() => handleDelete(product)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      aria-label={`Delete ${product.name}`}
                    >
                      {deletingId === product.id ? (
                        <LoadingSpinner size="sm" tone="inherit" />
                      ) : (
                        <FiTrash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
