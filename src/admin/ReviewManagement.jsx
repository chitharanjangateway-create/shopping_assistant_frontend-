import React, { useCallback, useEffect, useState } from 'react';
import { FaStar, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import AdminLayout from '../components/AdminLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../services/api';
import recommendationService from '../services/recommendationService';

export function ReviewManagement() {
  const [reviews, setReviews] = useState([]);
  const [sentimentFilter, setSentimentFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await recommendationService.getAdminReviews({ sentiment: sentimentFilter || undefined });
      setReviews(res.data || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [sentimentFilter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this review?')) return;
    try {
      await recommendationService.deleteAdminReview(id);
      toast.info('Review removed.');
      await loadReviews();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AdminLayout title="Review Management" subtitle="Inspect customer reviews, SVM/VADER classifications, and moderate content">
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 d-flex flex-row align-items-center justify-content-between flex-wrap gap-2">
        <span className="small fw-semibold">Filter by Sentiment:</span>
        <div className="btn-group btn-group-sm">
          {['', 'Positive', 'Neutral', 'Negative'].map((label) => (
            <button
              key={label || 'all'}
              type="button"
              className={`btn ${sentimentFilter === label ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setSentimentFilter(label)}
            >
              {label || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading customer reviews..." />
      ) : (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Review</th>
                  <th>Rating</th>
                  <th>SVM</th>
                  <th>VADER</th>
                  <th>Compound</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-4 text-muted">No reviews found.</td></tr>
                ) : (
                  reviews.map((rev) => (
                    <tr key={rev._id}>
                      <td className="fw-semibold">{rev.productName || rev.productId}</td>
                      <td>{rev.reviewerName || rev.userId}</td>
                      <td style={{ maxWidth: 320 }}>{rev.reviewText}</td>
                      <td><FaStar className="text-warning me-1" />{rev.rating}</td>
                      <td><span className="badge text-bg-light border">{rev.svmSentiment || 'Pending'}</span></td>
                      <td><span className="badge text-bg-light border">{rev.vaderSentiment || 'Pending'}</span></td>
                      <td>{Number(rev.vaderCompound || 0).toFixed(3)}</td>
                      <td className="text-end">
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(rev._id)}>
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default ReviewManagement;
