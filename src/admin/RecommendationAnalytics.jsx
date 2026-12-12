import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import AdminLayout from '../components/AdminLayout';
import '../components/ChartSetup';
import LoadingSpinner from '../components/LoadingSpinner';
import recommendationService from '../services/recommendationService';

export function RecommendationAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService
      .getRecommendationStatistics()
      .then((res) => setData(res.data || null))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Recommendation Analytics" subtitle="Top-rated, most viewed, and category recommendation performance">
        <LoadingSpinner text="Loading recommendation analytics..." />
      </AdminLayout>
    );
  }

  const mostRecommended = data?.mostRecommended || [];
  const mostViewed = data?.mostViewed || [];
  const topRated = data?.topRated || [];
  const mostPositive = data?.mostPositivelyReviewed || [];
  const byCategory = data?.byCategory || [];

  const categoryChartData = {
    labels: byCategory.map((c) => c.categoryName),
    datasets: [
      {
        label: 'Recommendations Count',
        data: byCategory.map((c) => c.count || 0),
        backgroundColor: '#0d6efd',
        borderRadius: 6,
      },
    ],
  };

  return (
    <AdminLayout title="Recommendation Analytics" subtitle="Performance of AI rankings, user views, and category demand">
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Category-wise Recommendations</h5>
            {byCategory.length > 0 ? (
              <div style={{ height: 260 }}>
                <Bar data={categoryChartData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            ) : (
              <p className="text-muted small my-auto text-center">No category recommendation telemetry yet.</p>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Most Viewed Products</h5>
            {mostViewed.length === 0 ? (
              <p className="text-muted small">No product views logged yet.</p>
            ) : (
              <ul className="list-group list-group-flush small">
                {mostViewed.map((item) => (
                  <li key={item.productId} className="list-group-item d-flex justify-content-between px-0">
                    <span className="fw-semibold">{item.productName || item.productId}</span>
                    <span className="badge bg-primary">{item.viewCount} views</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h6 className="fw-bold mb-3">Most Recommended</h6>
            {mostRecommended.length === 0 ? (
              <p className="text-muted small mb-0">No records yet.</p>
            ) : (
              <ul className="list-group list-group-flush small">
                {mostRecommended.map((p) => (
                  <li key={p.productId} className="list-group-item d-flex justify-content-between px-0">
                    <span>{p.productName}</span>
                    <strong>{Number(p.averageScore || 0).toFixed(1)}/100</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h6 className="fw-bold mb-3">Top-Rated Products</h6>
            {topRated.length === 0 ? (
              <p className="text-muted small mb-0">No records yet.</p>
            ) : (
              <ul className="list-group list-group-flush small">
                {topRated.map((p) => (
                  <li key={p._id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{p.productName}</span>
                    <strong>{Number(p.averageRating || 0).toFixed(1)} / 5</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h6 className="fw-bold mb-3">Most Positively Reviewed</h6>
            {mostPositive.length === 0 ? (
              <p className="text-muted small mb-0">No records yet.</p>
            ) : (
              <ul className="list-group list-group-flush small">
                {mostPositive.map((p) => (
                  <li key={p._id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{p.productName}</span>
                    <strong className="text-success">{Number(p.positiveReviewPercentage || 0).toFixed(1)}%</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default RecommendationAnalytics;
