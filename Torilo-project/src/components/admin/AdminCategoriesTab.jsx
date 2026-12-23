import { useState } from 'react'
import { FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi'
import { apiFetch } from '../../lib/api'
import { LoadingSpinner } from '../LoadingSpinner'

export function AdminCategoriesTab({ categories, onRefresh }) {
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const openCreate = () => {
    setEditingId(null)
    setName('')
    setDescription('')
    setFeedback({ type: '', message: '' })
    setShowForm(true)
  }

  const openEdit = (cat) => {
    setEditingId(cat.id)
    setName(cat.name || '')
    setDescription(cat.description || '')
    setFeedback({ type: '', message: '' })
    setShowForm(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback({ type: '', message: '' })
    setSaving(true)

    try {
      const payload = { name: name.trim(), description: description.trim() }
      if (editingId) {
        await apiFetch(`/api/categories/${editingId}/`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify(payload),
        })
        setFeedback({ type: 'success', message: 'Category updated successfully.' })
      } else {
        await apiFetch('/api/categories/', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        })
        setFeedback({ type: 'success', message: 'Category created successfully.' })
      }
      setShowForm(false)
      await onRefresh()
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not save category.' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return
    setFeedback({ type: '', message: '' })
    try {
      await apiFetch(`/api/categories/${cat.id}/`, { method: 'DELETE', auth: true })
      setFeedback({ type: 'success', message: 'Category deleted successfully.' })
      await onRefresh()
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Could not delete category.' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Categories</h2>
          <p className="text-xs text-slate-500">Organize your electronics and gadget catalog.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
        >
          <FiPlus className="h-4 w-4" aria-hidden="true" />
          New Category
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
              {editingId ? 'Edit Category' : 'Create Category'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Close category form"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-80"
            >
              {saving ? (
                <LoadingSpinner size="sm" tone="inverse" label="Saving..." />
              ) : (
                'Save Category'
              )}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {cat.product_count} items
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{cat.description || 'No description.'}</p>
            </div>
            <div className="mt-4 flex justify-end gap-1 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <FiEdit2 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <FiTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
