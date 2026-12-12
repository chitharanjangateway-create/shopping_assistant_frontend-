import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  FaBoxOpen,
  FaBrain,
  FaComments,
  FaLayerGroup,
  FaSmile,
  FaUsers,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import '../components/ChartSetup';
import LoadingSpinner from '../components/LoadingSpinner';
import recommendationService from '../services/recommendationService';

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService
      .getAdminDashboard()
      .then((res) => setStats(res.data || null))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Admin Dashboard" subtitle="Storefront, sentiment, and AI recommendation overview">
        <LoadingSpinner text="Loading dashboard analytics..." />
      </AdminLayout>
    );
  }

  const summary = stats?.summary || {
    totalCustomers: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalReviews: 0,
    positiveReviews: 0,
    negativeReviews: 0,
    neutralReviews: 0,
    totalRecommendations: 0,
  };

  const sentimentData = {
    labels: ['Positive', 'Negative', 'Neutral'],
    datasets: [
      {
        data: [summary.positiveReviews, summary.negativeReviews, summary.neutralReviews],
        backgroundColor: ['#16a34a', '#dc2626', '#f59e0b'],
        borderWidth: 0,
      },
    ],
  };

  const topCategories = stats?.topCategories || [];
  const categoryChartData = {
    labels: topCategories.map((c) => c.categoryName),
    datasets: [
      {
        label: 'Avg Rating (x20) / Sentiment',
        data: topCategories.map((c) => Math.round((c.averageRating || 0) * 20)),
        backgroundColor: '#0d6efd',
        borderRadius: 6,
      },
      {
        label: 'Positive Review %',
        data: topCategories.map((c) => Math.round(c.positiveReviewPercentage || 0)),
        backgroundColor: '#ff6b00',
        borderRadius: 6,
      },
    ],
  };

  const mostRecommended = stats?.mostRecommendedProducts || [];

  const kpiCards = [
    { label: 'Total Customers', value: summary.totalCustomers, icon: FaUsers, color: 'primary', to: '/admin/users' },
    { label: 'Total Products', value: summary.totalProducts, icon: FaBoxOpen, color: 'info', to: '/admin/products' },
    { label: 'Categories', value: summary.totalCategories, icon: FaLayerGroup, color: 'secondary', to: '/admin/categories' },
    { label: 'Customer Reviews', value: summary.totalReviews, icon: FaComments, color: 'warning', to: '/admin/reviews' },
    { label: 'Positive Reviews', value: summary.positiveReviews, icon: FaSmile, color: 'success', to: '/admin/sentiment-analytics' },
    { label: 'AI Recommendations', value: summary.totalRecommendations, icon: FaBrain, color: 'danger', to: '/admin/recommendation-analytics' },
  ];

  return (
    <AdminLayout title="Admin Analytics Dashboard" subtitle="Real-time overview of catalog, SVM + VADER sentiment, and AI recommendations">
      <div className="row g-3 mb-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="col-sm-6 col-xl-4" key={card.label}>
              <Link to={card.to} className="text-decoration-none text-dark">
                <div className="stat-card p-3 d-flex align-items-center justify-content-between h-100">
                  <div>
                    <div className="small text-muted fw-semibold">{card.label}</div>
                    <div className="h3 fw-bold mb-0">{card.value}</div>
                  </div>
                  <div className={`rounded-circle p-3 bg-${card.color}-subtle text-${card.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Review Sentiment Distribution</h5>
            {summary.totalReviews > 0 ? (
              <div style={{ maxWidth: 280 }} className="mx-auto">
                <Doughnut data={sentimentData} options={{ plugins: { legend: { position: 'bottom' } } }} />
              </div>
            ) : (
              <p className="text-muted small my-auto text-center">No analyzed reviews yet.</p>
            )}
            <div className="d-flex justify-content-around text-center mt-3 pt-3 border-top small">
              <div><strong className="text-success">{summary.positiveReviews}</strong><div>Positive</div></div>
              <div><strong className="text-warning">{summary.neutralReviews}</strong><div>Neutral</div></div>
              <div><strong className="text-danger">{summary.negativeReviews}</strong><div>Negative</div></div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Top-Performing Categories</h5>
            {topCategories.length > 0 ? (
              <div style={{ height: 280 }}>
                <Bar
                  data={categoryChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { min: 0, max: 100 } },
                  }}
                />
              </div>
            ) : (
              <p className="text-muted small my-auto text-center">Category performance data will populate as reviews arrive.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4">
        <h5 className="fw-bold mb-3">Most Recommended Products</h5>
        {mostRecommended.length === 0 ? (
          <p className="text-muted small mb-0">No recommendation records generated yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Avg Rating</th>
                  <th>Recommendation Count</th>
                  <th>Avg AI Score</th>
                </tr>
              </thead>
              <tbody>
                {mostRecommended.map((item) => (
                  <tr key={item.productId}>
                    <td className="fw-semibold">{item.productName}</td>
                    <td>{item.brand}</td>
                    <td>{Number(item.averageRating || 0).toFixed(1)} / 5</td>
                    <td>{item.recommendationCount}</td>
                    <td><span className="badge bg-primary">{Number(item.averageScore || 0).toFixed(1)}/100</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default Dashboard;
