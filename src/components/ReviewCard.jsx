import React from 'react';
import { FaEdit, FaRobot, FaStar, FaTrash, FaUserCircle } from 'react-icons/fa';

function badgeClassForSentiment(label) {
  if (label === 'Positive') return 'bg-success-subtle text-success border border-success-subtle';
  if (label === 'Negative') return 'bg-danger-subtle text-danger border border-danger-subtle';
  if (label === 'Neutral') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
  return 'bg-secondary-subtle text-secondary';
}

export function ReviewCard({
  review,
  canModify = false,
  onEdit = null,
  onDelete = null,
  showProductName = false,
}) {
  const posPct = Math.round(Number(review.vaderPositive || 0) * 100);
  const neuPct = Math.round(Number(review.vaderNeutral || 0) * 100);
  const negPct = Math.round(Number(review.vaderNegative || 0) * 100);
  const compound = Number(review.vaderCompound || 0);

  return (
    <div className="card border shadow-sm mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
          <div className="d-flex align-items-center gap-2">
            <FaUserCircle className="text-primary" size={28} />
            <div>
              <div className="fw-semibold">
                {review.reviewerName || 'Verified Customer'}
                {showProductName && review.productName && (
                  <span className="text-muted fw-normal small ms-2">on {review.productName}</span>
                )}
              </div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
              {[...Array(5)].map((_, idx) => (
                <FaStar
                  key={idx}
                  size={12}
                  className={idx < Number(review.rating || 0) ? 'text-warning me-1' : 'text-muted opacity-25 me-1'}
                />
              ))}
              {review.rating}/5
            </span>
            {canModify && onEdit && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => onEdit(review)}
                title="Edit review"
              >
                <FaEdit />
              </button>
            )}
            {canModify && onDelete && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => onDelete(review._id)}
                title="Delete review"
              >
                <FaTrash />
              </button>
            )}
          </div>
        </div>

        <p className="mb-3">{review.reviewText}</p>

        <div className="bg-light rounded p-3 border">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="d-flex flex-wrap align-items-center gap-2 small">
              <span className="fw-semibold text-dark d-inline-flex align-items-center gap-1">
                <FaRobot className="text-primary" /> AI Sentiment:
              </span>
              <span className={`badge ${badgeClassForSentiment(review.svmSentiment)}`}>
                SVM: {review.svmSentiment || 'Pending'}
              </span>
              <span className={`badge ${badgeClassForSentiment(review.vaderSentiment)}`}>
                VADER: {review.vaderSentiment || 'Pending'}
              </span>
            </div>
            <span className="small fw-semibold text-muted">
              Compound Score: <span className="text-dark">{compound.toFixed(3)}</span>
            </span>
          </div>

          <div className="row g-2 small text-muted">
            <div className="col-sm-4">
              <div className="d-flex justify-content-between">
                <span>Positive</span>
                <span>{posPct}%</span>
              </div>
              <div className="progress" style={{ height: 6 }}>
                <div className="progress-bar bg-success" style={{ width: `${posPct}%` }} />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="d-flex justify-content-between">
                <span>Neutral</span>
                <span>{neuPct}%</span>
              </div>
              <div className="progress" style={{ height: 6 }}>
                <div className="progress-bar bg-warning" style={{ width: `${neuPct}%` }} />
              </div>
            </div>
            <div className="col-sm-4">
              <div className="d-flex justify-content-between">
                <span>Negative</span>
                <span>{negPct}%</span>
              </div>
              <div className="progress" style={{ height: 6 }}>
                <div className="progress-bar bg-danger" style={{ width: `${negPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReviewCard;
