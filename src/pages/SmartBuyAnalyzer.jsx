import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  FaBalanceScale,
  FaBell,
  FaChartLine,
  FaCheckCircle,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaImage,
  FaLink,
  FaRobot,
  FaSearch,
  FaShieldAlt,
  FaStar,
  FaTag,
  FaTrophy,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../components/ChartSetup';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, resolveAssetUrl } from '../services/api';
import reviewService from '../services/reviewService';

const SUPPORTED_STORES = [
  'Amazon',
  'Flipkart',
  'Croma',
  'Reliance Digital',
  'Meesho',
  'Myntra',
  'Ajio',
  'Tata CLiQ',
  'Nykaa',
  'Purplle',
];

function decisionBadgeClass(decision) {
  if (decision === 'BUY NOW') return 'bg-success text-white';
  if (decision === 'WAIT FOR SALE') return 'bg-info text-dark';
  return 'bg-warning text-dark';
}

function StoreComparisonCard({ storeName, deal, isWinner, fallbackSearchUrl, onAddToCompare }) {
  const accentColor = storeName === 'Amazon' ? '#ff9900' : '#2874f0';
  const priceVal = Number(deal?.finalPrice ?? deal?.price ?? 0);

  return (
    <div
      className={`card h-100 rounded-4 shadow-sm border-2 ${
        isWinner ? 'border-success' : 'border-light'
      }`}
    >
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span
            className="badge px-3 py-2 fw-bold text-white"
            style={{ backgroundColor: accentColor }}
          >
            {storeName}
          </span>
          {isWinner ? (
            <span className="badge bg-success d-inline-flex align-items-center gap-1 px-2 py-1">
              <FaTrophy size={11} /> BEST DEAL
            </span>
          ) : deal ? (
            <span className="badge text-bg-light border text-muted">Alternative</span>
          ) : (
            <span className="badge text-bg-secondary">Search Store</span>
          )}
        </div>

        {deal ? (
          <>
            <div className="d-flex gap-3 align-items-center mb-3">
              <img
                src={resolveAssetUrl(deal.productImage)}
                alt={deal.productName}
                className="rounded-3 border bg-light flex-shrink-0"
                style={{ width: 84, height: 84, objectFit: 'contain' }}
              />
              <div className="overflow-hidden">
                <h6 className="fw-bold small mb-1 line-clamp-2">{deal.productName}</h6>
                <div className="d-flex flex-wrap align-items-center gap-2 small">
                  {deal.brand && (
                    <span className="badge text-bg-light border text-dark d-inline-flex align-items-center gap-1">
                      <FaTag size={9} /> {deal.brand}
                    </span>
                  )}
                  {Number(deal.averageRating || 0) > 0 && (
                    <span className="badge bg-success d-inline-flex align-items-center gap-1">
                      {Number(deal.averageRating).toFixed(1)} <FaStar size={10} />
                    </span>
                  )}
                  <span className="text-muted">{deal.currency || 'INR'}</span>
                </div>
              </div>
            </div>

            <div className="bg-light rounded-3 p-3 border mb-3 mt-auto">
              <div className="small text-muted">Live Store Price</div>
              <div className="h4 fw-bold text-dark mb-0">
                {priceVal > 0 ? `₹${priceVal.toLocaleString('en-IN')}` : 'Check on Store'}
              </div>
            </div>

            <div className="d-flex gap-2">
              {deal.sourceUrl && (
                <a
                  href={deal.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn btn-sm flex-grow-1 ${isWinner ? 'btn-success' : 'btn-outline-primary'}`}
                >
                  Open on {storeName} <FaExternalLinkAlt size={10} className="ms-1" />
                </a>
              )}
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => onAddToCompare(deal)}
                title="Add to full comparison table"
              >
                <FaBalanceScale />
              </button>
            </div>
          </>
        ) : (
          <div className="my-auto text-center py-3">
            <p className="text-muted small mb-3">
              No exact auto-matched listing was returned from {storeName} for this title.
            </p>
            {fallbackSearchUrl && (
              <a
                href={fallbackSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-primary btn-sm"
              >
                Search on {storeName} <FaExternalLinkAlt size={10} className="ms-1" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function SmartBuyAnalyzer() {
  const { user, addExternalCompareProduct, toggleCompareProduct } = useAuth();
  const [mode, setMode] = useState('url');
  const [url, setUrl] = useState('');
  const [productName, setProductName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sampleReviews, setSampleReviews] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState(null);

  // PriceQ-style price drop alert state
  const [alertEmail, setAlertEmail] = useState(user?.email || '');
  const [alertTargetPrice, setAlertTargetPrice] = useState('');
  const [savingAlert, setSavingAlert] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (mode === 'url' && !url.trim()) {
      toast.warning('Please paste a product URL from Flipkart, Amazon, or another store.');
      return;
    }
    if (mode === 'name' && !productName.trim()) {
      toast.warning('Please enter a product name.');
      return;
    }
    if (mode === 'image' && !imageFile) {
      toast.warning('Please choose a product image file to upload.');
      return;
    }

    setAnalyzing(true);
    try {
      let payload;
      if (mode === 'image') {
        payload = new FormData();
        payload.append('productImage', imageFile);
        if (productName.trim()) payload.append('productName', productName.trim());
        if (price !== '') payload.append('price', price);
        if (rating !== '') payload.append('rating', rating);
        if (sampleReviews.trim()) payload.append('sampleReviews', sampleReviews.trim());
      } else {
        payload = {
          url: mode === 'url' ? url.trim() : '',
          productName: productName.trim(),
          sampleReviews: sampleReviews.trim(),
        };
        if (price !== '') payload.price = price;
        if (rating !== '') payload.rating = rating;
      }

      const res = await reviewService.smartAnalyze(payload);
      setReport(res.data);
      const suggestedTarget = Math.round(
        Number(res.data?.pricePrediction?.predicted7DayLow || res.data?.product?.finalPrice || 0) * 0.95
      );
      if (suggestedTarget > 0) setAlertTargetPrice(String(suggestedTarget));
      toast.success('Amazon vs Flipkart comparison & AI verdict ready!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to analyze product.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCreatePriceAlert = async (e) => {
    e.preventDefault();
    if (!report?.product) return;
    setSavingAlert(true);
    try {
      const avf = report.amazonVsFlipkart;
      const bestDeal =
        avf?.cheaperStore === 'Flipkart'
          ? avf.flipkartDeal
          : avf?.cheaperStore === 'Amazon'
          ? avf.amazonDeal
          : report.product;
      await reviewService.createPriceAlert({
        email: alertEmail || user?.email,
        productName: report.product.productName,
        platform: bestDeal?.platform || 'Amazon / Flipkart',
        productUrl: bestDeal?.sourceUrl || report.product.sourceUrl || '',
        currentPrice: bestDeal?.finalPrice || report.product.finalPrice || 0,
        targetPrice: Number(alertTargetPrice),
        currency: 'INR',
      });
      toast.success('Price drop alert saved!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save price alert.'));
    } finally {
      setSavingAlert(false);
    }
  };

  const priceChartData = report?.pricePrediction
    ? (() => {
        const hist = report.pricePrediction.history30Days || [];
        const pred = report.pricePrediction.predictions7Days || [];
        const labels = [...hist.map((d) => d.date.slice(5)), ...pred.map((d) => d.date.slice(5))];
        const histSeries = [...hist.map((d) => d.price), ...pred.map(() => null)];
        const predSeries = [
          ...hist.map((_, i) => (i === hist.length - 1 ? hist[hist.length - 1].price : null)),
          ...pred.map((d) => d.price),
        ];
        return {
          labels,
          datasets: [
            {
              label: 'Past 30-Day Price',
              data: histSeries,
              borderColor: '#0d6efd',
              backgroundColor: 'rgba(13, 110, 253, 0.1)',
              tension: 0.3,
              fill: true,
            },
            {
              label: 'Predicted Next 7 Days',
              data: predSeries,
              borderColor: '#ff6b00',
              borderDash: [6, 4],
              tension: 0.3,
            },
          ],
        };
      })()
    : null;

  const avf = report?.amazonVsFlipkart;
  const currencySymbol = report?.product?.currency === 'USD' ? '$' : '₹';

  const handleAddBothToCompare = () => {
    if (avf?.amazonDeal) addExternalCompareProduct(avf.amazonDeal);
    if (avf?.flipkartDeal) addExternalCompareProduct(avf.flipkartDeal);
    if (!avf?.amazonDeal && !avf?.flipkartDeal && report?.product) {
      report.product.isExternal
        ? addExternalCompareProduct(report.product)
        : toggleCompareProduct(report.product._id);
    }
  };

  return (
    <div className="container py-4">
      <div className="hero-banner p-4 p-md-5 mb-4 shadow-sm">
        <span className="badge hero-chip text-white px-3 py-2 mb-2">
          <FaRobot className="me-2 text-accent" /> PriceQ-Style Amazon vs Flipkart AI Comparison
        </span>
        <h1 className="h2 fw-bold mb-2">
          Paste a Flipkart or Amazon Link — Compare Live Deals &amp; Get an AI Buy Verdict
        </h1>
        <p className="text-white-50 small mb-0">
          Automatically compares Amazon vs Flipkart prices, detects fake reviews with Random Forest,
          runs SVM + VADER sentiment, forecasts 7-day prices, and tells you which deal is best to buy.
        </p>
      </div>

      {/* 3-Mode Input Form */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <ul className="nav nav-pills mb-3 gap-2">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link d-flex align-items-center gap-2 ${mode === 'url' ? 'active' : ''}`}
              onClick={() => setMode('url')}
            >
              <FaLink /> Paste Flipkart / Amazon URL
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link d-flex align-items-center gap-2 ${mode === 'name' ? 'active' : ''}`}
              onClick={() => setMode('name')}
            >
              <FaSearch /> Search Product Name
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link d-flex align-items-center gap-2 ${mode === 'image' ? 'active' : ''}`}
              onClick={() => setMode('image')}
            >
              <FaImage /> Upload Product Image
            </button>
          </li>
        </ul>

        <form onSubmit={handleAnalyze}>
          {mode === 'url' && (
            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Paste Product Link from Flipkart, Amazon, or {SUPPORTED_STORES.slice(2).join(', ')}
              </label>
              <input
                type="url"
                className="form-control form-control-lg"
                placeholder="https://www.flipkart.com/... or https://www.amazon.in/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          )}

          {mode === 'name' && (
            <div className="mb-3">
              <label className="form-label small fw-semibold">Product Name</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="e.g. Sony WH-1000XM5, Apple iPhone 15 128GB, Samsung Galaxy S24..."
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
          )}

          {mode === 'image' && (
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Upload Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Product Name Hint (optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional product name for exact matching..."
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="row g-3 mb-3">
            <div className="col-sm-3">
              <label className="form-label small fw-semibold">Price Override (optional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-control form-control-sm"
                placeholder="Auto-fetched"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="col-sm-3">
              <label className="form-label small fw-semibold">Rating Override (optional)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                className="form-control form-control-sm"
                placeholder="Auto-fetched"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">
                Paste Customer Reviews to Scan (optional, one per line)
              </label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                placeholder="Great noise cancellation and comfort!&#10;BEST PRODUCT EVER BUY NOW 5 STARS!!!"
                value={sampleReviews}
                onChange={(e) => setSampleReviews(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-accent btn-lg px-4 fw-semibold" disabled={analyzing}>
            {analyzing ? 'Fetching Amazon & Flipkart Prices...' : 'Compare Amazon vs Flipkart & Analyze'}
          </button>
        </form>
      </div>

      {/* Results Dashboard */}
      {report && (
        <div className="d-flex flex-column gap-4">
          {/* AI Deal Verdict Banner (Which Deal is OK & Which to Buy) */}
          {avf && (
            <div
              className={`card border-0 shadow-sm rounded-4 p-4 border-start border-5 ${
                avf.isDealOk ? 'border-success' : 'border-warning'
              }`}
            >
              <div className="row g-4 align-items-center">
                <div className="col-lg-8">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className={`badge fs-6 px-3 py-2 ${avf.isDealOk ? 'bg-success' : 'bg-warning text-dark'}`}>
                      {avf.dealStatus}
                    </span>
                    <span className={`badge fs-6 px-3 py-2 ${decisionBadgeClass(report.buyingDecision)}`}>
                      {report.buyingDecision}
                    </span>
                    {avf.matchStatus === 'EXACT_SAME_BRAND' && (
                      <span className="badge fs-6 px-3 py-2 bg-primary-subtle text-primary border border-primary-subtle d-inline-flex align-items-center gap-1">
                        <FaCheckCircle size={12} /> Same Brand: {avf.matchedBrand}
                      </span>
                    )}
                    {avf.matchStatus === 'SIMILAR_PRODUCT_DIFFERENT_BRAND' && (
                      <span className="badge fs-6 px-3 py-2 bg-warning-subtle text-dark border border-warning d-inline-flex align-items-center gap-1">
                        <FaExclamationTriangle size={12} /> Different Brands ({avf.matchedBrand})
                      </span>
                    )}
                  </div>
                  <h2 className="h4 fw-bold mb-2">{avf.verdictHeadline}</h2>
                  <ul className="small text-muted mb-3 ps-3">
                    {(avf.verdictReasons || []).map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                      onClick={handleAddBothToCompare}
                    >
                      <FaBalanceScale /> Add Both to Comparison Table
                    </button>
                    <Link to="/compare" className="btn btn-outline-primary btn-sm">
                      Open Full Comparison Page
                    </Link>
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="bg-light rounded-4 p-3 border text-center">
                    <div className="small text-muted fw-semibold">SMARTBUY VALUE SCORE</div>
                    <div className="display-5 fw-bold text-primary my-1">
                      {Math.round(report.valueScore || 0)}
                      <span className="fs-6 text-muted">/100</span>
                    </div>
                    <div className="row g-1 small text-muted mt-2 pt-2 border-top">
                      <div className="col-6">Deal: {Math.round(report.breakdown?.priceDealScore || 0)}</div>
                      <div className="col-6">Sentiment: {Math.round(report.breakdown?.sentimentScore || 0)}</div>
                      <div className="col-6">Trust: {Math.round(report.breakdown?.trustScore || 0)}</div>
                      <div className="col-6">Forecast: {Math.round(report.breakdown?.predictionScore || 0)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Side-by-Side Amazon vs Flipkart Live Cards */}
          {avf && (
            <div className="row g-4">
              <div className="col-md-6">
                <StoreComparisonCard
                  storeName="Amazon"
                  deal={avf.amazonDeal}
                  isWinner={avf.cheaperStore === 'Amazon' || (avf.cheaperStore === 'Tie' && avf.recommendedStore === 'Buy on Amazon')}
                  fallbackSearchUrl={report.storeLinks?.find((s) => s.platform === 'Amazon')?.searchUrl}
                  onAddToCompare={addExternalCompareProduct}
                />
              </div>
              <div className="col-md-6">
                <StoreComparisonCard
                  storeName="Flipkart"
                  deal={avf.flipkartDeal}
                  isWinner={avf.cheaperStore === 'Flipkart' || (avf.cheaperStore === 'Tie' && avf.recommendedStore === 'Buy on Flipkart')}
                  fallbackSearchUrl={report.storeLinks?.find((s) => s.platform === 'Flipkart')?.searchUrl}
                  onAddToCompare={addExternalCompareProduct}
                />
              </div>
            </div>
          )}

          {/* Review Sentiment Analysis Card (TextBlob NLP + SVM + VADER) */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-2 d-flex align-items-center gap-2">
              <FaRobot className="text-primary" /> Review Sentiment Analysis (TextBlob NLP + SVM + VADER)
            </h5>
            <div className="row g-3 text-center small mb-2">
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">Positive Sentiment</div>
                  <div className="h5 fw-bold text-success mb-0">
                    {Number(report.sentimentSummary?.positivePercentage || 0).toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">Negative Sentiment</div>
                  <div className="h5 fw-bold text-danger mb-0">
                    {Number(report.sentimentSummary?.negativePercentage || 0).toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">TextBlob Polarity</div>
                  <div className="h5 fw-bold text-primary mb-0">
                    {Number(report.sentimentSummary?.textblobAveragePolarity || 0).toFixed(3)}
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">VADER Compound</div>
                  <div className="h5 fw-bold text-dark mb-0">
                    {Number(report.sentimentSummary?.averageCompound || 0).toFixed(3)}
                  </div>
                </div>
              </div>
            </div>
            {report.sentimentSummary?.textblobSamples?.length > 0 && (
              <div className="mt-2 pt-2 border-top d-flex flex-column gap-1 small">
                {report.sentimentSummary.textblobSamples.map((tb, idx) => (
                  <div key={idx} className="d-flex justify-content-between align-items-center gap-2">
                    <span className="text-truncate">{tb.reviewText}</span>
                    <span
                      className={`badge flex-shrink-0 ${
                        tb.sentiment === 'Positive'
                          ? 'bg-success'
                          : tb.sentiment === 'Negative'
                          ? 'bg-danger'
                          : 'bg-warning text-dark'
                      }`}
                    >
                      TextBlob: {tb.sentiment} ({Number(tb.polarity).toFixed(2)})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Price Drop Alert (PriceQ-style) */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-2 d-flex align-items-center gap-2">
              <FaBell className="text-accent" /> Set Price Drop Alert
            </h5>
            <p className="text-muted small mb-3">
              Track this product and save your target price alert in MongoDB.
            </p>
            <form onSubmit={handleCreatePriceAlert} className="row g-2 align-items-end">
              <div className="col-md-5">
                <label className="form-label small fw-semibold mb-1">Notification Email</label>
                <input
                  type="email"
                  className="form-control form-control-sm"
                  placeholder="you@example.com"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold mb-1">Target Price (₹)</label>
                <input
                  type="number"
                  min="1"
                  className="form-control form-control-sm"
                  placeholder="e.g. 24999"
                  value={alertTargetPrice}
                  onChange={(e) => setAlertTargetPrice(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-primary btn-sm w-100" disabled={savingAlert}>
                  {savingAlert ? 'Saving...' : 'Set Price Alert'}
                </button>
              </div>
            </form>
          </div>

          {/* 30-Day Price History & 7-Day AI Price Prediction */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <FaChartLine className="text-primary" /> 30-Day Price History &amp; 7-Day AI Price Prediction
                </h5>
                <div className="small text-muted">{report.pricePrediction?.modelType}</div>
              </div>
              <span
                className={`badge px-3 py-2 ${
                  report.pricePrediction?.trend === 'Dropping'
                    ? 'bg-success'
                    : report.pricePrediction?.trend === 'Rising'
                    ? 'bg-danger'
                    : 'bg-secondary'
                }`}
              >
                7-Day Trend: {report.pricePrediction?.trend} ({report.pricePrediction?.expectedChangePct > 0 ? '+' : ''}
                {report.pricePrediction?.expectedChangePct}%)
              </span>
            </div>

            {priceChartData && (
              <div style={{ height: 260 }} className="mb-3">
                <Line
                  data={priceChartData}
                  options={{ responsive: true, maintainAspectRatio: false }}
                />
              </div>
            )}

            <div className="row g-3 text-center small">
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">30-Day Average</div>
                  <div className="fw-bold">{currencySymbol}{Number(report.pricePrediction?.average30DayPrice || 0).toFixed(0)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">30-Day Lowest</div>
                  <div className="fw-bold text-success">{currencySymbol}{Number(report.pricePrediction?.min30DayPrice || 0).toFixed(0)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">30-Day Highest</div>
                  <div className="fw-bold text-danger">{currencySymbol}{Number(report.pricePrediction?.max30DayPrice || 0).toFixed(0)}</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="p-2 bg-light rounded border">
                  <div className="text-muted">Next 7-Day Low</div>
                  <div className="fw-bold text-primary">{currencySymbol}{Number(report.pricePrediction?.predicted7DayLow || 0).toFixed(0)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Fake Review Detection & All 10 Platforms */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <h5 className="fw-bold mb-2 d-flex align-items-center gap-2">
                  <FaShieldAlt className="text-success" /> Fake Review Detection (TF-IDF + Random Forest)
                </h5>
                <p className="text-muted small mb-3">{report.trustReport?.statusNote}</p>
                <div className="d-flex justify-content-around text-center bg-light rounded-3 p-3 border mb-3">
                  <div>
                    <div className="h4 fw-bold text-primary mb-0">{Math.round(report.trustReport?.trustScore || 0)}/100</div>
                    <div className="small text-muted">Trust Score</div>
                  </div>
                  <div>
                    <div className="h4 fw-bold text-success mb-0">{report.trustReport?.genuineCount || 0}</div>
                    <div className="small text-muted">Genuine</div>
                  </div>
                  <div>
                    <div className="h4 fw-bold text-danger mb-0">{report.trustReport?.fakeCount || 0}</div>
                    <div className="small text-muted">Fake / Spam</div>
                  </div>
                </div>

                {report.trustReport?.details?.length > 0 && (
                  <div className="d-flex flex-column gap-2 small">
                    {report.trustReport.details.slice(0, 6).map((item, idx) => (
                      <div key={idx} className="p-2 rounded border d-flex justify-content-between align-items-center gap-2">
                        <span className="text-truncate">{item.reviewText}</span>
                        <span className={`badge flex-shrink-0 ${item.isFake ? 'bg-danger' : 'bg-success'}`}>
                          {item.label} ({Math.round(item.genuineProbability * 100)}% genuine)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <h5 className="fw-bold mb-2 d-flex align-items-center gap-2">
                  <FaTag className="text-accent" /> Also Check Across All 10 Indian Stores
                </h5>
                <div className="row g-2 mt-2">
                  {(report.storeLinks || []).map((store) => (
                    <div className="col-6" key={store.platform}>
                      <a
                        href={store.searchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-secondary btn-sm w-100 d-flex justify-content-between align-items-center"
                      >
                        <span>{store.platform}</span>
                        <FaExternalLinkAlt size={11} />
                      </a>
                    </div>
                  ))}
                </div>

                {report.catalogMatches?.length > 0 && (
                  <div className="mt-3 pt-3 border-top">
                    <div className="small fw-bold mb-2 d-flex align-items-center gap-1">
                      <FaCheckCircle className="text-success" /> Matching Catalog Items:
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {report.catalogMatches.map((m) => (
                        <Link key={m._id} to={`/products/${m._id}`} className="btn btn-outline-primary btn-sm">
                          {m.productName} (${Number(m.finalPrice ?? m.price).toFixed(2)})
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SmartBuyAnalyzer;
