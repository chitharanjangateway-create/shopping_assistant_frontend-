import React from 'react';
import { FaBalanceScale, FaCheck, FaStar, FaStore } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../services/api';

function getSentimentStyle(label) {
  if (label === 'Positive') return 'sentiment-positive';
  if (label === 'Negative') return 'sentiment-negative';
  if (label === 'Neutral') return 'sentiment-neutral';
  return 'sentiment-none';
}

function getPlatformBadgeStyle(platform) {
  if (platform === 'Amazon') return { backgroundColor: '#ff9900', color: '#111827' };
  if (platform === 'Flipkart') return { backgroundColor: '#2874f0', color: '#ffffff' };
  return { backgroundColor: '#0f294a', color: '#ffffff' };
}

export function ProductCard({ product, recommendationMeta = null }) {
  const { compareIds, toggleCompareProduct } = useAuth();
  const isCompared = compareIds.includes(product._id);

  const price = Number(product.price || 0);
  const discount = Number(product.discount || 0);
  const finalPrice = Number(product.finalPrice ?? price * (1 - discount / 100));
  const avgRating = Number(product.averageRating || 0);
  const totalReviews = Number(product.totalReviews || 0);
  const sentimentLabel =
    product.sentimentLabel ||
    (totalReviews === 0
      ? 'No Reviews'
      : Number(product.averageSentimentScore || 0) >= 0.05
      ? 'Positive'
      : Number(product.averageSentimentScore || 0) <= -0.05
      ? 'Negative'
      : 'Neutral');

  return (
    <div className="product-card h-100 d-flex flex-column">
      <Link to={`/products/${product._id}`} className="text-decoration-none">
        <div className="product-card-img-wrap">
          <img src={resolveAssetUrl(product.productImage)} alt={product.productName} loading="lazy" />
          {discount > 0 && <span className="discount-badge">{discount}% OFF</span>}
          {product.platform && product.platform !== 'SmartShop Catalog' && (
            <span
              className="badge position-absolute d-inline-flex align-items-center gap-1 fw-bold"
              style={{
                bottom: 10,
                left: 10,
                fontSize: '0.72rem',
                ...getPlatformBadgeStyle(product.platform),
              }}
            >
              <FaStore size={10} /> {product.platform}
            </span>
          )}
          {recommendationMeta?.recommendationScore != null && (
            <span
              className="badge bg-primary position-absolute"
              style={{ top: 10, right: 10, fontSize: '0.75rem' }}
            >
              AI Score: {Math.round(recommendationMeta.recommendationScore)}/100
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-1 gap-2">
          <span className="text-uppercase fw-semibold text-primary" style={{ fontSize: '0.72rem' }}>
            {product.brand}
          </span>
          <span className="badge text-bg-light border text-muted" style={{ fontSize: '0.7rem' }}>
            {product.categoryName || 'General'}
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="text-decoration-none text-dark">
          <h6 className="fw-bold mb-2 line-clamp-2" style={{ minHeight: '2.5rem' }}>
            {product.productName}
          </h6>
        </Link>

        <div className="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-1">
          <div className="d-flex align-items-center gap-1 small">
            <span className="badge bg-success d-inline-flex align-items-center gap-1">
              {avgRating.toFixed(1)} <FaStar size={10} />
            </span>
            <span className="text-muted">({totalReviews})</span>
          </div>
          <span className={`sentiment-pill ${getSentimentStyle(sentimentLabel)}`}>
            {sentimentLabel}
          </span>
        </div>

        {recommendationMeta?.recommendationReason && (
          <p className="small text-muted bg-light rounded p-2 mb-2 border-start border-3 border-primary">
            {recommendationMeta.recommendationReason}
          </p>
        )}

        <div className="mt-auto pt-2 border-top">
          <div className="d-flex align-items-baseline gap-2 mb-1">
            <span className="fs-5 fw-bold text-dark">${finalPrice.toFixed(2)}</span>
            {discount > 0 && (
              <span className="small text-muted text-decoration-line-through">${price.toFixed(2)}</span>
            )}
          </div>
          {product.amazonPrice != null && product.flipkartPrice != null && (
            <div className="d-flex justify-content-between align-items-center bg-light rounded px-2 py-1 mb-2 border" style={{ fontSize: '0.73rem' }}>
              <span className={product.amazonPrice <= product.flipkartPrice ? 'fw-bold text-success' : 'text-muted'}>
                Amazon: ${Number(product.amazonPrice).toFixed(2)}
              </span>
              <span className={product.flipkartPrice < product.amazonPrice ? 'fw-bold text-success' : 'text-muted'}>
                Flipkart: ${Number(product.flipkartPrice).toFixed(2)}
              </span>
            </div>
          )}

          <div className="d-flex gap-2">
            <Link to={`/products/${product._id}`} className="btn btn-primary btn-sm flex-grow-1">
              View Details
            </Link>
            <button
              type="button"
              className={`btn btn-sm ${isCompared ? 'btn-accent' : 'btn-outline-secondary'}`}
              onClick={() => toggleCompareProduct(product._id)}
              title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
            >
              {isCompared ? <FaCheck /> : <FaBalanceScale />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
