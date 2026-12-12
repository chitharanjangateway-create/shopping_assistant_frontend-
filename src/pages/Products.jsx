import React, { useCallback, useEffect, useState } from 'react';
import { FaBalanceScale, FaFilter, FaLink, FaRedo } from 'react-icons/fa';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import productService from '../services/productService';

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { totalCompareCount, addExternalCompareProduct } = useAuth();
  const [quickLink, setQuickLink] = useState('');
  const [importingLink, setImportingLink] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categoryId: searchParams.get('categoryId') || '',
    brand: searchParams.get('brand') || '',
    platform: searchParams.get('platform') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    sentiment: searchParams.get('sentiment') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: searchParams.get('sortOrder') || 'desc',
    page: Number(searchParams.get('page') || 1),
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get('search') || '',
      categoryId: searchParams.get('categoryId') || '',
      sortBy: searchParams.get('sortBy') || prev.sortBy,
      sortOrder: searchParams.get('sortOrder') || prev.sortOrder,
    }));
  }, [searchParams]);

  useEffect(() => {
    Promise.allSettled([productService.getCategories(), productService.getBrands()]).then(
      ([catRes, brandRes]) => {
        if (catRes.status === 'fulfilled') setCategories(catRes.value?.data || []);
        if (brandRes.status === 'fulfilled') setBrands(brandRes.value?.data || []);
      }
    );
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 12, sortBy: filters.sortBy, sortOrder: filters.sortOrder };
      if (filters.search) params.search = filters.search;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.brand) params.brand = filters.brand;
      if (filters.platform) params.platform = filters.platform;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minRating) params.minRating = filters.minRating;
      if (filters.sentiment) params.sentiment = filters.sentiment;

      const res = await productService.getProducts(params);
      setProducts(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setSearchParams({});
    setFilters({
      search: '',
      categoryId: '',
      brand: '',
      platform: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sentiment: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
    });
  };

  const handleQuickImportLink = async (e) => {
    e.preventDefault();
    if (!quickLink.trim()) return;
    setImportingLink(true);
    try {
      const res = await productService.importExternalLink({ url: quickLink.trim() });
      addExternalCompareProduct(res.data.product);
      setQuickLink('');
      navigate('/compare');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not import that product link.'));
    } finally {
      setImportingLink(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Smart Product Catalog</h1>
          <p className="text-muted small mb-0">
            Filter by category, price, rating, and AI sentiment polarity ({meta.total} products)
          </p>
        </div>

        {totalCompareCount > 0 && (
          <Link to="/compare" className="btn btn-accent btn-sm d-flex align-items-center gap-2">
            <FaBalanceScale /> Compare Selected ({totalCompareCount})
          </Link>
        )}
      </div>

      {/* Quick Amazon / Flipkart Link Importer Banner */}
      <form onSubmit={handleQuickImportLink} className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-2 align-items-center">
          <div className="col-lg-4 small fw-semibold text-primary d-flex align-items-center gap-2">
            <FaLink /> Paste Amazon / Flipkart link to compare:
          </div>
          <div className="col-lg-6">
            <input
              type="url"
              className="form-control form-control-sm"
              placeholder="https://www.amazon.in/... or https://www.flipkart.com/..."
              value={quickLink}
              onChange={(e) => setQuickLink(e.target.value)}
            />
          </div>
          <div className="col-lg-2">
            <button type="submit" className="btn btn-primary btn-sm w-100" disabled={importingLink}>
              {importingLink ? 'Importing...' : 'Compare Link'}
            </button>
          </div>
        </div>
      </form>

      <div className="row g-4">
        {/* Filter Sidebar */}
        <aside className="col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 sticky-lg-top" style={{ top: 76 }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <FaFilter className="text-primary" /> Filters
              </h6>
              <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={resetFilters}>
                <FaRedo size={12} className="me-1" /> Reset
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Keyword</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Name or brand..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Store Platform</label>
              <select
                className="form-select form-select-sm"
                value={filters.platform}
                onChange={(e) => updateFilter('platform', e.target.value)}
              >
                <option value="">All Stores (Amazon &amp; Flipkart)</option>
                <option value="Amazon">Amazon</option>
                <option value="Flipkart">Flipkart</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Category</label>
              <select
                className="form-select form-select-sm"
                value={filters.categoryId}
                onChange={(e) => updateFilter('categoryId', e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Brand</label>
              <select
                className="form-select form-select-sm"
                value={filters.brand}
                onChange={(e) => updateFilter('brand', e.target.value)}
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Price Range ($)</label>
              <div className="row g-2">
                <div className="col-6">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Min"
                    min="0"
                    value={filters.minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Max"
                    min="0"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Minimum Rating</label>
              <select
                className="form-select form-select-sm"
                value={filters.minRating}
                onChange={(e) => updateFilter('minRating', e.target.value)}
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5 Stars &amp; Up</option>
                <option value="4">4.0 Stars &amp; Up</option>
                <option value="3">3.0 Stars &amp; Up</option>
              </select>
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Customer Sentiment</label>
              <select
                className="form-select form-select-sm"
                value={filters.sentiment}
                onChange={(e) => updateFilter('sentiment', e.target.value)}
              >
                <option value="">All Sentiments</option>
                <option value="Positive">Positive Reviews</option>
                <option value="Neutral">Neutral Reviews</option>
                <option value="Negative">Negative Reviews</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="col-lg-9">
          <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center flex-wrap gap-2">
                <span className="small text-muted me-2">
                  Showing <strong>{products.length}</strong> of <strong>{meta.total}</strong> results
                </span>
                <div className="btn-group btn-group-sm">
                  {['', 'Amazon', 'Flipkart'].map((store) => (
                    <button
                      key={store || 'all'}
                      type="button"
                      className={`btn ${filters.platform === store ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => updateFilter('platform', store)}
                    >
                      {store || 'All Stores'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <label className="small fw-semibold mb-0">Sort by:</label>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={`${filters.sortBy}:${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split(':');
                    setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
                  }}
                >
                  <option value="createdAt:desc">Newest Arrivals</option>
                  <option value="price:asc">Price: Low to High</option>
                  <option value="price:desc">Price: High to Low</option>
                  <option value="rating:desc">Highest Customer Rating</option>
                  <option value="sentiment:desc">Best AI Sentiment Score</option>
                  <option value="reviews:desc">Most Reviewed</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching products..." />
          ) : products.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
              <h5 className="fw-bold">No matching products found</h5>
              <p className="text-muted small mb-3">Try adjusting your search keyword, price range, or sentiment filter.</p>
              <button type="button" className="btn btn-primary btn-sm mx-auto" onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="row g-3">
                {products.map((product) => (
                  <div className="col-sm-6 col-xl-4" key={product._id}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              {meta.totalPages > 1 && (
                <nav className="mt-4 d-flex justify-content-center">
                  <ul className="pagination">
                    <li className={`page-item ${filters.page <= 1 ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                      >
                        Previous
                      </button>
                    </li>
                    {[...Array(meta.totalPages)].map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <li key={pageNum} className={`page-item ${filters.page === pageNum ? 'active' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => setFilters((p) => ({ ...p, page: pageNum }))}
                          >
                            {pageNum}
                          </button>
                        </li>
                      );
                    })}
                    <li className={`page-item ${filters.page >= meta.totalPages ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;
