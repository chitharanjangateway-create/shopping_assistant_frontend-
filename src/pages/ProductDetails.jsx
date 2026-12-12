import React, { useCallback, useEffect, useState } from 'react';
import { Doughnut, Line } from 'react-chartjs-2';
import { FaBalanceScale, FaBrain, FaChartLine, FaCheckCircle, FaExternalLinkAlt, FaShieldAlt, FaStar } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../components/ChartSetup';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import ReviewCard from '../components/ReviewCard';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import productService from '../services/productService';
import recommendationService from '../services/recommendationService';
import reviewService from '../services/reviewService';

export function ProductDetails() {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin, compareIds, toggleCompareProduct } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [sentimentSummary, setSentimentSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductData = useCallback(async () => {
    setLoading(true);
    try {
      const prodRes = await productService.getProductById(id);
      setProduct(prodRes.data);

      const [revRes, sentRes, insRes, simRes] = await Promise.allSettled([
        reviewService.getProductReviews(id),
        reviewService.getProductSentiment(id),
        reviewService.getProductInsights(id),
        recommendationService.getSimilar(id, { limit: 4 }),
      ]);

      if (revRes.status === 'fulfilled') setReviews(revRes.value?.data?.reviews || []);
      if (sentRes.status === 'fulfilled') setSentimentSummary(sentRes.value?.data || null);
      if (insRes.status === 'fulfilled') setInsights(insRes.value?.data || null);
      if (simRes.status === 'fulfilled') setSimilarProducts(simRes.value?.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load product details.'));
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProductData();
  }, [loadProductData]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim() || reviewText.trim().length < 3) {
      toast.warning('Please write a review (at least 3 characters).');
      return;
    }

    setSubmittingReview(true);
    try {
      if (editingReviewId) {
        await reviewService.updateReview(editingReviewId, { reviewText: reviewText.trim(), rating });
        toast.success('Review updated & re-analyzed with SVM and VADER!');
      } else {
        await reviewService.createReview({ productId: id, reviewText: reviewText.trim(), rating });
        toast.success('Review submitted & analyzed with SVM and VADER!');
      }
      setReviewText('');
      setRating(5);
      setEditingReviewId(null);
      await loadProductData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not submit review.'));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (rev) => {
    setEditingReviewId(rev._id);
    setReviewText(rev.reviewText);
    setRating(rev.rating);
    window.scrollTo({ top: document.body.scrollHeight / 2, behavior: 'smooth' });
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewService.deleteReview(reviewId);
      toast.info('Review deleted.');
      await loadProductData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner text="Loading product details & AI sentiment..." />;

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>Product Not Found</h3>
        <Link to="/products" className="btn btn-primary mt-3">
          Back to Products
        </Link>
      </div>
    );
  }

  const posCount = sentimentSummary?.counts?.Positive ?? 0;
  const neuCount = sentimentSummary?.counts?.Neutral ?? 0;
  const negCount = sentimentSummary?.counts?.Negative ?? 0;
  const hasSentimentChart = posCount + neuCount + negCount > 0;
  const isCompared = compareIds.includes(product._id);

  const chartData = {
    labels: ['Positive', 'Neutral', 'Negative'],
    datasets: [
      {
        data: [posCount, neuCount, negCount],
        backgroundColor: ['#16a34a', '#f59e0b', '#dc2626'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
          <li className="breadcrumb-item active">{product.productName}</li>
        </ol>
      </nav>

      {/* Main Product Panel */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <div className="row g-4">
          <div className="col-md-5">
            <div className="bg-light rounded-4 overflow-hidden border d-flex align-items-center justify-content-center" style={{ height: 380 }}>
              <img
                src={resolveAssetUrl(product.productImage)}
                alt={product.productName}
                className="img-fluid w-100 h-100"
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>

          <div className="col-md-7">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="badge text-bg-primary">{product.categoryName}</span>
              <span className="badge text-bg-light border text-dark">{product.brand}</span>
              <span className={`badge ${product.stock > 0 ? 'text-bg-success' : 'text-bg-danger'}`}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="h3 fw-bold mb-2">{product.productName}</h1>

            <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
              <span className="badge bg-success fs-6 d-inline-flex align-items-center gap-1">
                {Number(product.averageRating || 0).toFixed(1)} <FaStar size={14} />
              </span>
              <span className="text-muted small">{product.totalReviews || 0} Customer Reviews</span>
              <span className="small fw-semibold text-primary">
                Positive Sentiment: {Number(product.positiveReviewPercentage || 0).toFixed(0)}%
              </span>
            </div>

            <div className="d-flex align-items-baseline gap-3 mb-3">
              <span className="display-6 fw-bold text-dark">
                ${Number(product.finalPrice ?? product.price).toFixed(2)}
              </span>
              {Number(product.discount || 0) > 0 && (
                <>
                  <span className="fs-5 text-muted text-decoration-line-through">
                    ${Number(product.price).toFixed(2)}
                  </span>
                  <span className="badge bg-warning text-dark">{product.discount}% OFF</span>
                </>
              )}
            </div>

            <p className="text-muted mb-4">{product.description}</p>

            {/* AI Insights & SmartBuy Decision Card */}
            <div className="bg-light border rounded-4 p-3 mb-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <div className="d-flex align-items-center gap-2 fw-bold text-primary">
                  <FaBrain /> SmartBuy AI Quality, Trust &amp; Buying Decision
                </div>
                {insights?.buyingDecision && (
                  <span
                    className={`badge px-3 py-2 ${
                      insights.buyingDecision === 'BUY NOW'
                        ? 'bg-success'
                        : insights.buyingDecision === 'WAIT FOR SALE'
                        ? 'bg-info text-dark'
                        : 'bg-warning text-dark'
                    }`}
                  >
                    {insights.buyingDecision} (Value: {Math.round(insights.valueScore || 0)}/100)
                  </span>
                )}
              </div>
              <div className="row g-2 small">
                <div className="col-6 col-sm-3">
                  <div className="text-muted">VADER Compound</div>
                  <div className="fw-bold fs-6">{Number(product.averageSentimentScore || 0).toFixed(3)}</div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="text-muted">Positive Reviews</div>
                  <div className="fw-bold fs-6 text-success">{Number(product.positiveReviewPercentage || 0).toFixed(1)}%</div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="text-muted">Review Trust Score</div>
                  <div className="fw-bold fs-6 text-primary">
                    <FaShieldAlt className="me-1" />
                    {Math.round(insights?.trustReport?.trustScore ?? 60)}/100
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="text-muted">7-Day Price Trend</div>
                  <div className="fw-bold fs-6">{insights?.pricePrediction?.trend || 'Stable'}</div>
                </div>
              </div>
              {insights?.decisionReason && (
                <div className="small text-muted mt-2 pt-2 border-top">{insights.decisionReason}</div>
              )}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn ${isCompared ? 'btn-accent' : 'btn-outline-primary'} d-flex align-items-center gap-2`}
                onClick={() => toggleCompareProduct(product._id)}
              >
                {isCompared ? <FaCheckCircle /> : <FaBalanceScale />}
                {isCompared ? 'Added to Compare' : 'Add to Compare'}
              </button>
              <Link to="/compare" className="btn btn-primary">
                Go to Comparison Page
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications + Sentiment Breakdown */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Product Specifications</h5>
            {product.specifications && Object.keys(product.specifications).length > 0 ? (
              <table className="table table-striped table-sm mb-0">
                <tbody>
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key}>
                      <th className="w-40 text-muted fw-semibold">{key}</th>
                      <td>{String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-muted small mb-0">No technical specifications listed for this product.</p>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">AI Sentiment Breakdown</h5>
            {hasSentimentChart ? (
              <div style={{ maxWidth: 260 }} className="mx-auto">
                <Doughnut data={chartData} options={{ plugins: { legend: { position: 'bottom' } } }} />
              </div>
            ) : (
              <p className="text-muted small my-auto text-center">
                Submit a customer review below to generate live SVM and VADER sentiment analytics.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 30-Day Price History + 7-Day AI Prediction + 10-Store Links */}
      {insights?.pricePrediction && (
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <FaChartLine className="text-primary" /> 30-Day Price History &amp; 7-Day AI Forecast
                </h5>
                <span className="badge bg-primary-subtle text-primary border">
                  {insights.pricePrediction.trend} ({insights.pricePrediction.expectedChangePct > 0 ? '+' : ''}
                  {insights.pricePrediction.expectedChangePct}%)
                </span>
              </div>
              <div style={{ height: 220 }}>
                <Line
                  data={{
                    labels: [
                      ...insights.pricePrediction.history30Days.map((d) => d.date.slice(5)),
                      ...insights.pricePrediction.predictions7Days.map((d) => d.date.slice(5)),
                    ],
                    datasets: [
                      {
                        label: '30-Day History',
                        data: [
                          ...insights.pricePrediction.history30Days.map((d) => d.price),
                          ...insights.pricePrediction.predictions7Days.map(() => null),
                        ],
                        borderColor: '#0d6efd',
                        tension: 0.3,
                      },
                      {
                        label: '7-Day Prediction',
                        data: [
                          ...insights.pricePrediction.history30Days.map((_, i, arr) =>
                            i === arr.length - 1 ? arr[arr.length - 1].price : null
                          ),
                          ...insights.pricePrediction.predictions7Days.map((d) => d.price),
                        ],
                        borderColor: '#ff6b00',
                        borderDash: [5, 5],
                        tension: 0.3,
                      },
                    ],
                  }}
                  options={{ responsive: true, maintainAspectRatio: false }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
              <h5 className="fw-bold mb-3">Check Across Other Stores</h5>
              <div className="d-flex flex-wrap gap-2">
                {(insights.storeLinks || []).map((st) => (
                  <a
                    key={st.platform}
                    href={st.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                  >
                    {st.platform} <FaExternalLinkAlt size={10} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Review Submission & Reviews List */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-5">
        <h4 className="fw-bold mb-3">Customer Reviews &amp; Live AI Analysis</h4>

        {isAuthenticated ? (
          <form onSubmit={handleReviewSubmit} className="bg-light rounded-4 p-3 border mb-4">
            <h6 className="fw-bold mb-2">
              {editingReviewId ? 'Edit Your Review' : 'Write a Product Review'}
            </h6>
            <div className="row g-3 align-items-center mb-2">
              <div className="col-auto">
                <label className="small fw-semibold me-2">Star Rating:</label>
                <select
                  className="form-select form-select-sm d-inline-block w-auto"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Good</option>
                  <option value={3}>3 Stars — Average</option>
                  <option value={2}>2 Stars — Below Average</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>
            </div>
            <textarea
              className="form-control mb-3"
              rows={3}
              placeholder="Share your honest experience with this product (analyzed in real time by SVM & VADER)..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary btn-sm px-4" disabled={submittingReview}>
                {submittingReview
                  ? 'Analyzing & Saving...'
                  : editingReviewId
                  ? 'Update Review'
                  : 'Submit Review'}
              </button>
              {editingReviewId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => {
                    setEditingReviewId(null);
                    setReviewText('');
                    setRating(5);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="alert alert-info d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
            <span>Sign in to submit a review and view real-time SVM &amp; VADER sentiment scoring.</span>
            <Link to="/login" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="text-muted mb-0">No reviews yet. Be the first to review this product!</p>
        ) : (
          reviews.map((rev) => (
            <ReviewCard
              key={rev._id}
              review={rev}
              canModify={Boolean(user && (user._id === rev.userId || isAdmin))}
              onEdit={handleEditReview}
              onDelete={handleDeleteReview}
            />
          ))
        )}
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section>
          <h4 className="fw-bold mb-3">Similar AI-Recommended Products</h4>
          <div className="row g-3">
            {similarProducts.map((item) => {
              const prod = item.product || item;
              return (
                <div className="col-sm-6 col-lg-3" key={prod._id}>
                  <ProductCard
                    product={prod}
                    recommendationMeta={
                      item.recommendationScore
                        ? {
                            recommendationScore: item.recommendationScore,
                            recommendationReason: item.recommendationReason,
                          }
                        : null
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetails;
