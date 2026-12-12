import React, { useCallback, useEffect, useState } from 'react';
import { FaEdit, FaPlus, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../components/AdminLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import productService from '../services/productService';

const EMPTY_FORM = {
  productName: '',
  description: '',
  brand: '',
  categoryId: '',
  price: '',
  discount: '0',
  stock: '10',
  productImage: '',
  imageFile: null,
  specsText: '{"Warranty": "1 Year"}',
};

export function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getProducts({ limit: 100 }),
        productService.getCategories(),
      ]);
      setProducts(prodRes.data || []);
      const cats = catRes.data || [];
      setCategories(cats);
      if (!editingId && cats.length > 0 && !form.categoryId) {
        setForm((prev) => ({ ...prev, categoryId: cats[0]._id }));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [editingId, form.categoryId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?._id || '',
    });
    setShowForm(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      productName: prod.productName || '',
      description: prod.description || '',
      brand: prod.brand || '',
      categoryId: prod.categoryId || categories[0]?._id || '',
      price: String(prod.price ?? ''),
      discount: String(prod.discount ?? 0),
      stock: String(prod.stock ?? 0),
      productImage: prod.productImage || '',
      imageFile: null,
      specsText: JSON.stringify(prod.specifications || {}, null, 2),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let parsedSpecs = {};
    if (form.specsText.trim()) {
      try {
        parsedSpecs = JSON.parse(form.specsText);
      } catch {
        toast.error('Specifications must be valid JSON (e.g. {"Color": "Black"}).');
        return;
      }
    }

    setSaving(true);
    try {
      let payload;
      if (form.imageFile) {
        payload = new FormData();
        payload.append('productName', form.productName.trim());
        payload.append('description', form.description.trim());
        payload.append('brand', form.brand.trim());
        payload.append('categoryId', form.categoryId);
        payload.append('price', form.price);
        payload.append('discount', form.discount || '0');
        payload.append('stock', form.stock || '0');
        payload.append('specifications', JSON.stringify(parsedSpecs));
        payload.append('productImage', form.imageFile);
      } else {
        payload = {
          productName: form.productName.trim(),
          description: form.description.trim(),
          brand: form.brand.trim(),
          categoryId: form.categoryId,
          price: Number(form.price),
          discount: Number(form.discount || 0),
          stock: Number(form.stock || 0),
          productImage: form.productImage.trim(),
          specifications: parsedSpecs,
        };
      }

      if (editingId) {
        await productService.updateProduct(editingId, payload);
        toast.success('Product updated successfully.');
      } else {
        await productService.createProduct(payload);
        toast.success('Product created successfully.');
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await productService.deleteProduct(id);
      toast.info('Product deleted.');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AdminLayout title="Product Management" subtitle="Add, edit, upload images, and manage inventory & pricing">
      <div className="d-flex justify-content-end mb-3">
        <button type="button" className="btn btn-primary btn-sm d-flex align-items-center gap-2" onClick={openAdd}>
          <FaPlus /> Add New Product
        </button>
      </div>

      {showForm && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h5 className="fw-bold mb-3">{editingId ? 'Edit Product' : 'Add Product'}</h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Product Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Brand</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Category</label>
                <select
                  className="form-select"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  required
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.categoryName}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Discount (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  className="form-control"
                  value={form.discount}
                  onChange={(e) => setForm({ ...form, discount: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Stock</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Image URL (optional if uploading file)</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.productImage}
                  onChange={(e) => setForm({ ...form, productImage: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Upload Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Specifications (JSON)</label>
                <textarea
                  className="form-control font-monospace small"
                  rows={3}
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                />
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button type="submit" className="btn btn-primary btn-sm px-4" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
              </button>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Loading products..." />
      ) : (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Sentiment</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={resolveAssetUrl(p.productImage)}
                          alt={p.productName}
                          style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 6 }}
                        />
                        <div>
                          <div className="fw-semibold">{p.productName}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{p.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td>{p.categoryName}</td>
                    <td>
                      <div className="fw-bold">${Number(p.finalPrice ?? p.price).toFixed(2)}</div>
                      {p.discount > 0 && <span className="badge bg-warning text-dark">{p.discount}% off</span>}
                    </td>
                    <td>{p.stock}</td>
                    <td>{Number(p.averageRating || 0).toFixed(1)} ({p.totalReviews || 0})</td>
                    <td>{p.sentimentLabel || 'No Reviews'}</td>
                    <td className="text-end">
                      <button className="btn btn-outline-primary btn-sm me-1" onClick={() => openEdit(p)}>
                        <FaEdit />
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(p._id)}>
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
    </AdminLayout>
  );
}

export default ProductManagement;
