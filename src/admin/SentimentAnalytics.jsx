import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import AdminLayout from '../components/AdminLayout';
import '../components/ChartSetup';
import LoadingSpinner from '../components/LoadingSpinner';
import recommendationService from '../services/recommendationService';

export function SentimentAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService
      .getSentimentStatistics()
      .then((res) => setData(res.data || null))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Sentiment Analytics" subtitle="Product-wise and category-wise SVM & VADER insights">
        <LoadingSpinner text="Loading sentiment analytics..." />
      </AdminLayout>
    );
  }

  const overall = data?.overall || { Positive: 0, Negative: 0, Neutral: 0, Total: 0 };
  const total = Math.max(1, overall.Total || 0);
  const byProduct = data?.byProduct || [];
  const byCategory = data?.byCategory || [];

  const doughnutData = {
    labels: ['Positive', 'Negative', 'Neutral'],
    datasets: [
      {
        data: [overall.Positive, overall.Negative, overall.Neutral],
        backgroundColor: ['#16a34a', '#dc2626', '#f59e0b'],
        borderWidth: 0,
      },
    ],
  };

  const categoryBarData = {
    labels: byCategory.map((c) => c.categoryName),
    datasets: [
      {
        label: 'Positive %',
        data: byCategory.map((c) => Math.round(c.positivePercentage || 0)),
        backgroundColor: '#16a34a',
        borderRadius: 6,
      },
      {
        label: 'Negative %',
        data: byCategory.map((c) => Math.round(c.negativePercentage || 0)),
        backgroundColor: '#dc2626',
        borderRadius: 6,
      },
    ],
  };

  return (
    <AdminLayout title="Sentiment Analytics" subtitle="SVM & VADER review polarity across products and categories">
      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="stat-card p-3 border-start border-4 border-success">
            <div className="small text-muted">Positive Reviews</div>
            <div className="h4 fw-bold text-success mb-0">
              {overall.Positive} ({((overall.Positive / total) * 100).toFixed(1)}%)
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card p-3 border-start border-4 border-warning">
            <div className="small text-muted">Neutral Reviews</div>
            <div className="h4 fw-bold text-warning mb-0">
              {overall.Neutral} ({((overall.Neutral / total) * 100).toFixed(1)}%)
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="stat-card p-3 border-start border-4 border-danger">
            <div className="small text-muted">Negative Reviews</div>
            <div className="h4 fw-bold text-danger mb-0">
              {overall.Negative} ({((overall.Negative / total) * 100).toFixed(1)}%)
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Overall Polarity Share</h5>
            {overall.Total > 0 ? (
              <div style={{ maxWidth: 260 }} className="mx-auto">
                <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom' } } }} />
              </div>
            ) : (
              <p className="text-muted small text-center my-auto">No reviews analyzed yet.</p>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Category-wise Sentiment Comparison</h5>
            {byCategory.length > 0 ? (
              <div style={{ height: 260 }}>
                <Bar
                  data={categoryBarData}
                  options={{ responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }}
                />
              </div>
            ) : (
              <p className="text-muted small text-center my-auto">No category sentiment data available yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4">
        <h5 className="fw-bold mb-3">Product-wise Sentiment Breakdown</h5>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Product</th>
                <th>Total Reviews</th>
                <th>Positive %</th>
                <th>Negative %</th>
                <th>Avg Compound Score</th>
              </tr>
            </thead>
            <tbody>
              {byProduct.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-4 text-muted">No product sentiment statistics available.</td></tr>
              ) : (
                byProduct.map((p) => (
                  <tr key={p._id}>
                    <td className="fw-semibold">{p.productName}</td>
                    <td>{p.totalReviews}</td>
                    <td className="text-success fw-semibold">{Number(p.positiveReviewPercentage || 0).toFixed(1)}%</td>
                    <td className="text-danger fw-semibold">{Number(p.negativeReviewPercentage || 0).toFixed(1)}%</td>
                    <td>{Number(p.averageSentimentScore || 0).toFixed(3)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default SentimentAnalytics;
