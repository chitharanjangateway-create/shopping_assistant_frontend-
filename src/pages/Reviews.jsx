import React, { useCallback, useEffect, useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import ReviewCard from '../components/ReviewCard';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import productService from '../services/productService';
import reviewService from '../services/reviewService';

export function Reviews() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productReviews, setProductReviews] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState(null);

  useEffect(() => {
    productService
      .getProducts({ limit: 50 })
      .then((res) => {
        const items = res.data || [];
        setProducts(items);
        if (items.length > 0) setSelectedProductId(items[0]._id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const loadReviews = useCallback(async () => {
    if (selectedProductId) {
      reviewService
        .getProductReviews(selectedProductId)
        .then((res) => setProductReviews(res.data?.reviews || []))
        .catch(() => setProductReviews([]));
    }
    if (isAuthenticated) {
      reviewService
        .getMyReviews()
        .then((res) => setMyReviews(res.data || []))
        .catch(() => setMyReviews([]));
    }
  }, [selectedProductId, isAuthenticated]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      toast.warning('Please select a product.');
      return;
    }
    if (reviewText.trim().length < 3) {
      toast.warning('Please enter at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = editingId
        ? await reviewService.updateReview(editingId, { reviewText: reviewText.trim(), rating })
        : await reviewService.createReview({
            productId: selectedProductId,
            reviewText: reviewText.trim(),
            rating,
          });
      setLastAnalysis(res.data);
      toast.success(editingId ? 'Review updated & analyzed!' : 'Review submitted & analyzed!');
      setReviewText('');
      setRating(5);
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to save review.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (rev) => {
    setEditingId(rev._id);
    if (rev.productId) setSelectedProductId(rev.productId);
    setReviewText(rev.reviewText);
    setRating(rev.rating);
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewService.deleteReview(reviewId);
      toast.info('Review deleted.');
      await loadReviews();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner text="Loading reviews workspace..." />;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Customer Reviews &amp; Feedback</h1>
          <p className="text-muted small mb-0">
            Submit, edit, and manage product reviews with automatic SVM &amp; VADER sentiment scoring
          </p>
        </div>
        <Link to="/sentiment-analysis" className="btn btn-outline-primary btn-sm">
          Open Sentiment Lab
        </Link>
      </div>

      <div className="row g-4">
        {/* Submission Form */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FaStar className="text-warning" /> {editingId ? 'Edit Review' : 'Submit a Review'}
            </h5>

            {!isAuthenticated ? (
              <div className="alert alert-info mb-0">
                Please <Link to="/login" className="fw-bold">Sign In</Link> to submit and manage reviews.
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Select Product</label>
                  <select
                    className="form-select"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    disabled={Boolean(editingId)}
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.productName} ({p.brand})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Rating (1–5 Stars)</label>
                  <select
                    className="form-select"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars — Outstanding</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Average</option>
                    <option value={2}>2 Stars — Poor</option>
                    <option value={1}>1 Star — Terrible</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Your Review</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Describe product quality, performance, value for money..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary flex-grow-1" disabled={submitting}>
                    {submitting ? 'Analyzing...' : editingId ? 'Update Review' : 'Submit Review'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setReviewText('');
                        setRating(5);
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}

            {lastAnalysis && (
              <div className="alert alert-success mt-3 mb-0 small">
                <div className="fw-bold mb-1">Immediate AI Analysis Result:</div>
                <div>SVM Prediction: <strong>{lastAnalysis.svmSentiment || 'N/A'}</strong></div>
                <div>
                  VADER Sentiment: <strong>{lastAnalysis.vaderSentiment || 'N/A'}</strong> (Compound:{' '}
                  {Number(lastAnalysis.vaderCompound || 0).toFixed(3)})
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Feed */}
        <div className="col-lg-7">
          {isAuthenticated && myReviews.length > 0 && (
            <div className="mb-4">
              <h5 className="fw-bold mb-3">My Submitted Reviews ({myReviews.length})</h5>
              {myReviews.map((rev) => (
                <ReviewCard
                  key={rev._id}
                  review={rev}
                  canModify
                  showProductName
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}

          <h5 className="fw-bold mb-3">Selected Product Reviews ({productReviews.length})</h5>
          {productReviews.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-4 text-muted">
              No reviews found for this product yet.
            </div>
          ) : (
            productReviews.map((rev) => (
              <ReviewCard
                key={rev._id}
                review={rev}
                canModify={Boolean(user && (user._id === rev.userId || isAdmin))}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Reviews;
