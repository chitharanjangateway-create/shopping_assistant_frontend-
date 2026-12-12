import React, { useCallback, useEffect, useState } from 'react';
import { FaEdit, FaPlus, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../components/AdminLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../services/api';
import productService from '../services/productService';

export function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ categoryName: '', description: '', image: '' });
  const [saving, setSaving] = useState(false);
  const [selectedCategoryProducts, setSelectedCategoryProducts] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getCategories();
      setCategories(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await productService.updateCategory(editingId, form);
        toast.success('Category updated.');
      } else {
        await productService.createCategory(form);
        toast.success('Category created.');
      }
      setEditingId(null);
      setForm({ categoryName: '', description: '', image: '' });
      await loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      categoryName: cat.categoryName || '',
      description: cat.description || '',
      image: cat.image || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await productService.deleteCategory(id);
      toast.info('Category deleted.');
      await loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleViewProducts = async (cat) => {
    try {
      const res = await productService.getProductsByCategory(cat._id, { limit: 50 });
      setSelectedCategoryProducts({
        category: cat,
        items: res.data?.items || [],
      });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AdminLayout title="Category Management" subtitle="Create, update, and organize product categories">
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FaPlus className="text-primary" /> {editingId ? 'Edit Category' : 'Add Category'}
            </h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.categoryName}
                  onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Image URL (optional)</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm flex-grow-1" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Add Category'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ categoryName: '', description: '', image: '' });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          {loading ? (
            <LoadingSpinner text="Loading categories..." />
          ) : (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Products</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat._id}>
                        <td className="fw-semibold">{cat.categoryName}</td>
                        <td className="text-muted">{cat.description || '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                            onClick={() => handleViewProducts(cat)}
                          >
                            {cat.productCount ?? 0} product(s)
                          </button>
                        </td>
                        <td className="text-end">
                          <button className="btn btn-outline-primary btn-sm me-1" onClick={() => handleEdit(cat)}>
                            <FaEdit />
                          </button>
                          <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(cat._id)}>
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedCategoryProducts && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mt-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              Products in &ldquo;{selectedCategoryProducts.category.categoryName}&rdquo; (
              {selectedCategoryProducts.items.length})
            </h5>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setSelectedCategoryProducts(null)}
            >
              Close
            </button>
          </div>
          {selectedCategoryProducts.items.length === 0 ? (
            <p className="text-muted small mb-0">No products assigned to this category yet.</p>
          ) : (
            <ul className="list-group list-group-flush small">
              {selectedCategoryProducts.items.map((p) => (
                <li key={p._id} className="list-group-item d-flex justify-content-between px-0">
                  <span className="fw-semibold">{p.productName} ({p.brand})</span>
                  <span>
                    ${Number(p.finalPrice ?? p.price).toFixed(2)} &bull; Stock: {p.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </AdminLayout>
  );
}

export default CategoryManagement;
