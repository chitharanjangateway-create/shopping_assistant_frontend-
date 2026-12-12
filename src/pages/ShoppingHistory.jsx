import React, { useEffect, useState } from 'react';
import { FaEye, FaHistory, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import recommendationService from '../services/recommendationService';

export function ShoppingHistory() {
  const [viewedProducts, setViewedProducts] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService
      .getShoppingHistory()
      .then((res) => {
        setViewedProducts(res.data?.viewedProducts || []);
        setActivityLog(res.data?.activities || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading your browsing & activity history..." />;

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1 d-flex align-items-center gap-2">
          <FaHistory className="text-primary" /> Shopping &amp; Browsing History
        </h1>
        <p className="text-muted small mb-0">
          Products you recently viewed, compared, and reviewed — used to personalize your AI recommendations
        </p>
      </div>

      <section className="mb-5">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <FaEye className="text-primary" /> Previously Viewed Products
        </h5>
        {viewedProducts.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
            <p className="text-muted mb-3">No product views recorded yet. Browse products to build your shopping history.</p>
            <Link to="/products" className="btn btn-primary btn-sm mx-auto">
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="row g-3">
            {viewedProducts.map((product) => (
              <div className="col-sm-6 col-lg-3" key={product._id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {activityLog.length > 0 && (
        <section>
          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaStar className="text-accent" /> Recent Interaction Timeline
          </h5>
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>Activity</th>
                    <th>Product</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLog.map((act) => (
                    <tr key={act._id}>
                      <td>
                        <span className="badge text-bg-primary text-uppercase">{act.activityType}</span>
                      </td>
                      <td>
                        <Link to={`/products/${act.productId}`} className="text-decoration-none fw-semibold">
                          {act.productName || act.productId}
                        </Link>
                      </td>
                      <td className="text-muted">
                        {act.timestamp ? new Date(act.timestamp).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default ShoppingHistory;
