import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  FaBalanceScale,
  FaExternalLinkAlt,
  FaLink,
  FaPlus,
  FaRobot,
  FaStore,
  FaTrash,
  FaTrophy,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../components/ChartSetup';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import productService from '../services/productService';

function formatPrice(product) {
  const value = Number(product.finalPrice ?? product.price ?? 0);
  const symbol = product.currency === 'INR' ? '₹' : '$';
  return `${symbol}${value.toFixed(2)}`;
}

export function Comparison() {
  const {
    compareIds,
    externalCompareList,
    totalCompareCount,
    toggleCompareProduct,
    addExternalCompareProduct,
    removeExternalCompareProduct,
    clearCompare,
  } = useAuth();

  const [allProducts, setAllProducts] = useState([]);
  const [selectedToAdd, setSelectedToAdd] = useState('');
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(true);

  // External link importer state
  const [linkUrl, setLinkUrl] = useState('');
  const [manualPrice, setManualPrice] = useState('');
  const [manualRating, setManualRating] = useState('');
  const [sampleReviews, setSampleReviews] = useState('');
  const [showAdvancedLink, setShowAdvancedLink] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importPreview, setImportPreview] = useState(null);

  useEffect(() => {
    productService
      .getProducts({ limit: 50 })
      .then((res) => setAllProducts(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (totalCompareCount < 2) {
      setComparisonData(null);
      return;
    }

    productService
      .compareProducts(compareIds, externalCompareList)
      .then((res) => setComparisonData(res.data))
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Failed to compare selected products.'));
      });
  }, [compareIds, externalCompareList, totalCompareCount]);

  const handleAddCatalogProduct = () => {
    if (!selectedToAdd) return;
    if (compareIds.includes(selectedToAdd)) {
      toast.info('Product is already in comparison.');
      return;
    }
    toggleCompareProduct(selectedToAdd);
    setSelectedToAdd('');
  };

  const handleImportLink = async (e) => {
    e.preventDefault();
    if (!linkUrl.trim()) {
      toast.warning('Paste an Amazon, Flipkart, or e-commerce product URL.');
      return;
    }
    setImporting(true);
    try {
      const payload = { url: linkUrl.trim() };
      if (manualPrice !== '') payload.price = manualPrice;
      if (manualRating !== '') payload.rating = manualRating;
      if (sampleReviews.trim()) payload.sampleReviews = sampleReviews.trim();

      const res = await productService.importExternalLink(payload);
      const data = res.data;
      setImportPreview(data);
      addExternalCompareProduct(data.product);
      setLinkUrl('');
      setManualPrice('');
      setManualRating('');
      setSampleReviews('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not analyze that product link.'));
    } finally {
      setImporting(false);
    }
  };

  const handleSavePreviewEdits = (e) => {
    e.preventDefault();
    if (!importPreview?.product) return;
    const updated = {
      ...importPreview.product,
      price: Number(importPreview.product.price || 0),
      finalPrice: Number(importPreview.product.price || 0),
      averageRating: Math.min(5, Math.max(0, Number(importPreview.product.averageRating || 0))),
    };
    setImportPreview({ ...importPreview, product: updated });
    addExternalCompareProduct(updated);
  };

  if (loading) return <LoadingSpinner text="Loading cross-platform comparison tool..." />;

  const comparedProducts =
    comparisonData?.products || [
      ...allProducts.filter((p) => compareIds.includes(p._id)).map((p) => ({ ...p, platform: 'SmartShop Catalog' })),
      ...externalCompareList,
    ];

  const specKeys = Array.from(
    new Set(comparedProducts.flatMap((p) => (p.specifications ? Object.keys(p.specifications) : [])))
  );

  const chartData =
    comparedProducts.length >= 2
      ? {
          labels: comparedProducts.map((p) => `${p.productName.slice(0, 18)} (${p.platform || 'Store'})`),
          datasets: [
            {
              label: 'Rating (out of 100)',
              data: comparedProducts.map((p) => Math.round(Number(p.averageRating || 0) * 20)),
              backgroundColor: '#0d6efd',
              borderRadius: 6,
            },
            {
              label: 'Positive Reviews (%)',
              data: comparedProducts.map((p) => Math.round(Number(p.positiveReviewPercentage || 0))),
              backgroundColor: '#16a34a',
              borderRadius: 6,
            },
          ],
        }
      : null;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1 d-flex align-items-center gap-2">
            <FaBalanceScale className="text-primary" /> Cross-Platform Product Comparison
          </h1>
          <p className="text-muted small mb-0">
            Compare SmartShop AI catalog items or paste links from Amazon, Flipkart, Myntra &amp; other stores
          </p>
        </div>

        {totalCompareCount > 0 && (
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={clearCompare}>
            <FaTrash className="me-1" /> Clear All ({totalCompareCount})
          </button>
        )}
      </div>

      {/* Paste Amazon / Flipkart / Store Link Panel */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 border-start border-4 border-primary">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <FaLink className="text-primary" /> Paste Product Link (Amazon, Flipkart, or Other Store)
          </h5>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none"
            onClick={() => setShowAdvancedLink((v) => !v)}
          >
            {showAdvancedLink ? 'Hide optional price/reviews' : '+ Add price, rating, or reviews manually'}
          </button>
        </div>
        <p className="text-muted small mb-3">
          Paste any Amazon or Flipkart product URL to extract product details, match with our catalog, and compare prices &amp; sentiment side by side.
        </p>

        <form onSubmit={handleImportLink}>
          <div className="row g-2 align-items-center">
            <div className="col-md-9">
              <input
                type="url"
                className="form-control"
                placeholder="https://www.amazon.in/... or https://www.flipkart.com/..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-accent w-100" disabled={importing}>
                {importing ? 'Fetching Link...' : 'Fetch & Add to Compare'}
              </button>
            </div>
          </div>

          {showAdvancedLink && (
            <div className="row g-2 mt-2 pt-2 border-top">
              <div className="col-sm-3">
                <label className="form-label small fw-semibold mb-1">Price (optional override)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control form-control-sm"
                  placeholder="e.g. 29990"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                />
              </div>
              <div className="col-sm-3">
                <label className="form-label small fw-semibold mb-1">Store Rating (0–5)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  className="form-control form-control-sm"
                  placeholder="e.g. 4.5"
                  value={manualRating}
                  onChange={(e) => setManualRating(e.target.value)}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold mb-1">
                  Paste Store Reviews (one per line — analyzed by SVM &amp; VADER)
                </label>
                <textarea
                  rows={2}
                  className="form-control form-control-sm"
                  placeholder="Great sound quality and battery!&#10;Case feels slightly bulky."
                  value={sampleReviews}
                  onChange={(e) => setSampleReviews(e.target.value)}
                />
              </div>
            </div>
          )}
        </form>

        {/* Preview & Editable Fallback if Store Blocked Bot Scraping */}
        {importPreview && (
          <div className="mt-3 pt-3 border-top">
            <div
              className={`alert ${
                importPreview.fetchStatus === 'fetched' ? 'alert-info' : 'alert-warning'
              } small py-2 mb-3`}
            >
              <strong>{importPreview.product?.platform}:</strong> {importPreview.fetchNote}
            </div>

            <form onSubmit={handleSavePreviewEdits} className="bg-light rounded-3 p-3 border mb-3">
              <div className="row g-2 align-items-end">
                <div className="col-md-5">
                  <label className="form-label small fw-semibold mb-1">Product Title</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={importPreview.product.productName}
                    onChange={(e) =>
                      setImportPreview({
                        ...importPreview,
                        product: { ...importPreview.product, productName: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold mb-1">Brand</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={importPreview.product.brand}
                    onChange={(e) =>
                      setImportPreview({
                        ...importPreview,
                        product: { ...importPreview.product, brand: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold mb-1">
                    Price ({importPreview.product.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control form-control-sm"
                    value={importPreview.product.price}
                    onChange={(e) =>
                      setImportPreview({
                        ...importPreview,
                        product: { ...importPreview.product, price: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="col-md-1">
                  <label className="form-label small fw-semibold mb-1">Rating</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    className="form-control form-control-sm"
                    value={importPreview.product.averageRating}
                    onChange={(e) =>
                      setImportPreview({
                        ...importPreview,
                        product: { ...importPreview.product, averageRating: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-primary btn-sm w-100">
                    Update Item
                  </button>
                </div>
              </div>
            </form>

            {importPreview.analyzedReviews?.length > 0 && (
              <div className="mb-3 small">
                <div className="fw-bold mb-1 d-flex align-items-center gap-1">
                  <FaRobot className="text-primary" /> Live SVM &amp; VADER Analysis on Imported Reviews:
                </div>
                {importPreview.analyzedReviews.map((rev, idx) => (
                  <div key={idx} className="d-flex justify-content-between align-items-center border-bottom py-1 gap-2">
                    <span className="text-truncate">{rev.reviewText}</span>
                    <span className="badge text-bg-light border flex-shrink-0">
                      SVM: {rev.svmSentiment} | VADER: {rev.vaderSentiment} ({Number(rev.vaderCompound).toFixed(2)})
                    </span>
                  </div>
                ))}
              </div>
            )}

            {importPreview.catalogMatches?.length > 0 && (
              <div className="small">
                <div className="fw-bold mb-2">Matching Products in SmartShop Catalog:</div>
                <div className="d-flex flex-wrap gap-2">
                  {importPreview.catalogMatches.map((match) => (
                    <button
                      key={match._id}
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => toggleCompareProduct(match._id)}
                    >
                      <FaPlus className="me-1" /> {match.productName} ({formatPrice(match)})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Catalog Product Picker */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-8">
            <select
              className="form-select"
              value={selectedToAdd}
              onChange={(e) => setSelectedToAdd(e.target.value)}
            >
              <option value="">Or select a SmartShop catalog product to compare (up to 4 total)...</option>
              {allProducts.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.productName} — ${Number(p.finalPrice ?? p.price).toFixed(2)} ({p.brand})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <button type="button" className="btn btn-primary w-100" onClick={handleAddCatalogProduct}>
              <FaPlus className="me-1" /> Add Catalog Product
            </button>
          </div>
        </div>
      </div>

      {comparedProducts.length < 2 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
          <h5 className="fw-bold">Select or paste at least 2 products to compare</h5>
          <p className="text-muted small mb-3">
            Currently selected: {comparedProducts.length}. Paste an Amazon/Flipkart link above or select catalog products.
          </p>
          <Link to="/products" className="btn btn-primary btn-sm mx-auto">
            Browse Products
          </Link>
        </div>
      ) : (
        <>
          {comparisonData?.summary && (
            <div className="alert alert-success border-0 shadow-sm rounded-4 mb-4">
              <div className="d-flex align-items-start gap-3">
                <FaTrophy size={24} className="text-warning flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-bold">Cross-Platform AI Comparison Summary</div>
                  <div className="small mb-2">{comparisonData.summary}</div>
                  {Array.isArray(comparisonData.differences) && comparisonData.differences.length > 0 && (
                    <ul className="small mb-0 ps-3">
                      {comparisonData.differences.map((diff, idx) => (
                        <li key={idx}>{diff}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-bordered align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ minWidth: 180 }}>Attribute</th>
                    {comparedProducts.map((p) => (
                      <th key={p._id} className="text-center" style={{ minWidth: 220 }}>
                        {comparisonData?.bestProductId === p._id && (
                          <span className="badge bg-success mb-2 d-inline-block">
                            <FaTrophy className="me-1" /> Best Overall
                          </span>
                        )}
                        <div className="mb-2">
                          <span className="badge text-bg-primary d-inline-flex align-items-center gap-1">
                            <FaStore size={11} /> {p.platform || 'SmartShop Catalog'}
                          </span>
                        </div>
                        <div className="mb-2">
                          <img
                            src={resolveAssetUrl(p.productImage)}
                            alt={p.productName}
                            style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 10 }}
                          />
                        </div>
                        {p.isExternal ? (
                          <div className="fw-bold small">{p.productName}</div>
                        ) : (
                          <Link to={`/products/${p._id}`} className="text-decoration-none text-dark d-block fw-bold small">
                            {p.productName}
                          </Link>
                        )}
                        <div className="d-flex justify-content-center gap-2 mt-1">
                          {p.sourceUrl && (
                            <a
                              href={p.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-link btn-sm p-0 text-decoration-none"
                            >
                              Open Link <FaExternalLinkAlt size={10} />
                            </a>
                          )}
                          <button
                            type="button"
                            className="btn btn-link btn-sm text-danger p-0"
                            onClick={() =>
                              p.isExternal
                                ? removeExternalCompareProduct(p._id)
                                : toggleCompareProduct(p._id)
                            }
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th className="bg-light">Platform / Store</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center fw-semibold">
                        {p.platform || 'SmartShop Catalog'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Brand</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center">{p.brand}</td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Final Price</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center fw-bold text-primary">
                        {Number(p.finalPrice ?? p.price ?? 0) > 0 ? formatPrice(p) : 'Enter price above'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Customer Rating</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center fw-semibold">
                        {Number(p.averageRating || 0).toFixed(1)} / 5 ({p.totalReviews || 0} reviews)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Positive Reviews</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center text-success fw-semibold">
                        {Number(p.positiveReviewPercentage || 0).toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Negative Reviews</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center text-danger fw-semibold">
                        {Number(p.negativeReviewPercentage || 0).toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-light">Avg Sentiment Score</th>
                    {comparedProducts.map((p) => (
                      <td key={p._id} className="text-center fw-semibold">
                        {Number(p.averageSentimentScore || 0).toFixed(3)}
                      </td>
                    ))}
                  </tr>
                  {specKeys.map((key) => (
                    <tr key={key}>
                      <th className="bg-light">{key}</th>
                      {comparedProducts.map((p) => (
                        <td key={p._id} className="text-center small">
                          {p.specifications?.[key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {chartData && (
            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h5 className="fw-bold mb-3">Cross-Platform Rating vs Positive Sentiment</h5>
              <div style={{ height: 280 }}>
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { min: 0, max: 100 } },
                  }}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Comparison;
