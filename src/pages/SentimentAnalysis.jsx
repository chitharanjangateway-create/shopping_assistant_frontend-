import React, { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { FaBrain, FaChartBar, FaFlask, FaRobot } from 'react-icons/fa';
import { toast } from 'react-toastify';
import '../components/ChartSetup';
import { extractErrorMessage } from '../services/api';
import productService from '../services/productService';
import reviewService from '../services/reviewService';

export function SentimentAnalysis() {
  const [reviewText, setReviewText] = useState(
    'The product quality is excellent. Battery life is amazing and I really love this purchase!'
  );
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productSentiment, setProductSentiment] = useState(null);
  const [modelMetrics, setModelMetrics] = useState(null);

  useEffect(() => {
    productService
      .getProducts({ limit: 40 })
      .then((res) => {
        const items = res.data || [];
        setProducts(items);
        if (items.length > 0) setSelectedProductId(items[0]._id);
      })
      .catch(() => {});

    reviewService
      .getModelEvaluation()
      .then((res) => setModelMetrics(res.data || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedProductId) return;
    reviewService
      .getProductSentiment(selectedProductId)
      .then((res) => setProductSentiment(res.data || null))
      .catch(() => setProductSentiment(null));
  }, [selectedProductId]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!reviewText.trim() || reviewText.trim().length < 3) {
      toast.warning('Enter at least 3 characters to analyze.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await reviewService.analyzeReview(reviewText.trim());
      setAnalysis(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Sentiment analysis service is not ready yet.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const vaderBarData = analysis?.vader
    ? {
        labels: ['Positive', 'Neutral', 'Negative'],
        datasets: [
          {
            label: 'VADER Score (0–1)',
            data: [
              analysis.vader.positive,
              analysis.vader.neutral,
              analysis.vader.negative,
            ],
            backgroundColor: ['#16a34a', '#f59e0b', '#dc2626'],
            borderRadius: 6,
          },
        ],
      }
    : null;

  const productDoughnutData = productSentiment?.counts
    ? {
        labels: ['Positive', 'Neutral', 'Negative'],
        datasets: [
          {
            data: [
              productSentiment.counts.Positive || 0,
              productSentiment.counts.Neutral || 0,
              productSentiment.counts.Negative || 0,
            ],
            backgroundColor: ['#16a34a', '#f59e0b', '#dc2626'],
            borderWidth: 0,
          },
        ],
      }
    : null;

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">
          <FaFlask className="text-primary me-2" />
          AI Sentiment Analysis Lab (SVM + VADER)
        </h1>
        <p className="text-muted small mb-0">
          Test live customer review classification using our trained TF-IDF Support Vector Machine and NLTK VADER analyzer
        </p>
      </div>

      <div className="row g-4 mb-4">
        {/* Live Text Analyzer */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FaRobot className="text-primary" /> Analyze a Customer Review
            </h5>
            <form onSubmit={handleAnalyze}>
              <textarea
                className="form-control mb-3"
                rows={4}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Type or paste any product review..."
              />
              <button type="submit" className="btn btn-primary px-4" disabled={analyzing}>
                {analyzing ? 'Running SVM & VADER...' : 'Analyze Sentiment'}
              </button>
            </form>

            {analysis && (
              <div className="mt-4 pt-3 border-top">
                <div className="row g-3 mb-3">
                  <div className="col-sm-6 col-md-3">
                    <div className="p-3 rounded-3 bg-light border h-100">
                      <div className="small text-muted">SVM Prediction</div>
                      <div className="h5 fw-bold text-primary mb-1">
                        {analysis.svm?.sentiment || 'N/A'}
                      </div>
                      {analysis.svm?.confidence != null && (
                        <div className="small text-muted">
                          Score: {Number(analysis.svm.confidence).toFixed(3)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="col-sm-6 col-md-3">
                    <div className="p-3 rounded-3 bg-light border h-100">
                      <div className="small text-muted">VADER Sentiment</div>
                      <div className="h5 fw-bold text-success mb-1">
                        {analysis.vader?.sentiment || 'N/A'}
                      </div>
                      <div className="small text-muted">
                        Compound: {Number(analysis.vader?.compound || 0).toFixed(3)}
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 col-md-3">
                    <div className="p-3 rounded-3 bg-light border h-100">
                      <div className="small text-muted">TextBlob NLP</div>
                      <div className="h5 fw-bold text-info mb-1">
                        {analysis.textblob?.sentiment || 'N/A'}
                      </div>
                      <div className="small text-muted">
                        Polarity: {Number(analysis.textblob?.polarity || 0).toFixed(3)}
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 col-md-3">
                    <div className="p-3 rounded-3 bg-light border h-100">
                      <div className="small text-muted">Fake Review (RF)</div>
                      <div className={`h5 fw-bold mb-1 ${analysis.fakeReview?.isFake ? 'text-danger' : 'text-success'}`}>
                        {analysis.fakeReview?.label || 'Genuine'}
                      </div>
                      {analysis.fakeReview?.genuineProbability != null && (
                        <div className="small text-muted">
                          Trust: {Math.round(analysis.fakeReview.genuineProbability * 100)}%
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {vaderBarData && (
                  <div style={{ maxHeight: 220 }}>
                    <Bar
                      data={vaderBarData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: { y: { min: 0, max: 1 } },
                        plugins: { legend: { display: false } },
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Product Sentiment Distribution */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FaChartBar className="text-accent" /> Product Sentiment Distribution
            </h5>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Choose Product</label>
              <select
                className="form-select form-select-sm"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.productName}
                  </option>
                ))}
              </select>
            </div>

            {productDoughnutData ? (
              <div style={{ maxWidth: 260 }} className="mx-auto my-2">
                <Doughnut
                  data={productDoughnutData}
                  options={{ plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            ) : (
              <p className="text-muted small text-center my-auto">
                Select a product with reviews to view sentiment distribution.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Actual Trained SVM Evaluation Metrics */}
      {modelMetrics && (
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaBrain className="text-primary" /> Trained SVM Model Evaluation Metrics
          </h5>
          <div className="row g-3 text-center">
            <div className="col-6 col-md-3">
              <div className="p-3 bg-light rounded-3 border">
                <div className="small text-muted">Accuracy</div>
                <div className="h4 fw-bold text-primary mb-0">
                  {(Number(modelMetrics.accuracy || 0) * 100).toFixed(2)}%
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 bg-light rounded-3 border">
                <div className="small text-muted">Precision (Weighted)</div>
                <div className="h4 fw-bold text-success mb-0">
                  {(Number(modelMetrics.precision || 0) * 100).toFixed(2)}%
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 bg-light rounded-3 border">
                <div className="small text-muted">Recall (Weighted)</div>
                <div className="h4 fw-bold text-info mb-0">
                  {(Number(modelMetrics.recall || 0) * 100).toFixed(2)}%
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 bg-light rounded-3 border">
                <div className="small text-muted">F1-Score (Weighted)</div>
                <div className="h4 fw-bold text-accent mb-0">
                  {(Number(modelMetrics.f1Score || 0) * 100).toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          {modelMetrics.modelComparison && (
            <div className="mt-4 pt-3 border-top">
              <h6 className="fw-bold mb-3">Model Benchmark Comparison (SVM vs Naïve Bayes vs VADER)</h6>
              <div style={{ height: 240 }}>
                <Bar
                  data={{
                    labels: Object.keys(modelMetrics.modelComparison),
                    datasets: [
                      {
                        label: 'Accuracy (%)',
                        data: Object.values(modelMetrics.modelComparison).map((m) =>
                          Math.round(Number(m.accuracy || 0) * 1000) / 10
                        ),
                        backgroundColor: '#0d6efd',
                        borderRadius: 6,
                      },
                      {
                        label: 'F1-Score (%)',
                        data: Object.values(modelMetrics.modelComparison).map((m) =>
                          Math.round(Number(m.f1Score || 0) * 1000) / 10
                        ),
                        backgroundColor: '#ff6b00',
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { min: 0, max: 100 } },
                  }}
                />
              </div>
            </div>
          )}

          {Array.isArray(modelMetrics.confusionMatrix) && Array.isArray(modelMetrics.classes) && (
            <div className="mt-4 pt-3 border-top">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <h6 className="fw-bold mb-0">Held-Out Test Confusion Matrix</h6>
                <span className="small text-muted">
                  Train Samples: <strong>{modelMetrics.trainSamples}</strong> &bull; Test Samples:{' '}
                  <strong>{modelMetrics.testSamples}</strong> &bull; Version:{' '}
                  <code>{modelMetrics.modelVersion}</code>
                </span>
              </div>
              <div className="table-responsive">
                <table className="table table-bordered table-sm text-center align-middle mb-0 small" style={{ maxWidth: 480 }}>
                  <thead className="table-light">
                    <tr>
                      <th>Actual \ Predicted</th>
                      {modelMetrics.classes.map((cls) => (
                        <th key={cls}>{cls}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modelMetrics.confusionMatrix.map((row, rIdx) => (
                      <tr key={modelMetrics.classes[rIdx]}>
                        <th className="table-light">{modelMetrics.classes[rIdx]}</th>
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className={rIdx === cIdx ? 'fw-bold text-success bg-success-subtle' : ''}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SentimentAnalysis;
