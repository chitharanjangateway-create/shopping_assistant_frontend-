import React, { useEffect, useState } from 'react';
import { FaBrain, FaFire, FaHeart, FaLayerGroup, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import recommendationService from '../services/recommendationService';

export function Recommendations() {
  const { isAuthenticated } = useAuth();
  const [personalized, setPersonalized] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [trending, setTrending] = useState([]);
  const [positiveReviewed, setPositiveReviewed] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      setLoading(true);
      const [persRes, topRes, trendRes, catRes] = await Promise.allSettled([
        isAuthenticated ? recommendationService.getPersonalized({ limit: 8 }) : Promise.resolve(null),
        recommendationService.getTopRated({ limit: 8 }),
        recommendationService.getTrending({ limit: 8 }),
        productService.getCategories(),
      ]);

      if (!active) return;

      if (persRes.status === 'fulfilled' && persRes.value?.data) {
        setPersonalized(persRes.value.data);
      }
      if (topRes.status === 'fulfilled') {
        const list = topRes.value?.data || [];
        setTopRated(list);
        const pos = [...list].sort(
          (a, b) =>
            Number((b.product || b).positiveReviewPercentage || 0) -
            Number((a.product || a).positiveReviewPercentage || 0)
        );
        setPositiveReviewed(pos.slice(0, 4));
      }
      if (trendRes.status === 'fulfilled') {
        setTrending(trendRes.value?.data || []);
      }
      if (catRes.status === 'fulfilled') {
        const cats = catRes.value?.data || [];
        setCategories(cats);
        if (cats.length > 0) setSelectedCategoryId(cats[0]._id);
      }
      setLoading(false);
    }

    loadAll();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!selectedCategoryId) return;
    productService
      .getProductsByCategory(selectedCategoryId, { sortBy: 'rating', sortOrder: 'desc', limit: 4 })
      .then((res) => setCategoryProducts(res.data?.items || []))
      .catch(() => setCategoryProducts([]));
  }, [selectedCategoryId]);

  if (loading) return <LoadingSpinner text="Computing AI product recommendations..." />;

  const renderGrid = (items) => (
    <div className="row g-3">
      {items.map((item) => {
        const product = item.product || item;
        return (
          <div className="col-sm-6 col-lg-3" key={product._id}>
            <ProductCard
              product={product}
              recommendationMeta={
                item.recommendationScore != null
                  ? {
                      recommendationScore: item.recommendationScore,
                      recommendationReason: item.recommendationReason,
                    }
                  : null
              }
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="container py-4">
      <div className="card border-0 bg-brand-navy text-white rounded-4 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h1 className="h3 fw-bold mb-1 d-flex align-items-center gap-2">
              <FaBrain className="text-accent" /> Intelligent AI Recommendation Engine
            </h1>
            <p className="text-white-50 small mb-0">
              Transparent ranking formula: 30% Rating &bull; 25% SVM+VADER Sentiment &bull; 20% Category Match &bull; 15% Budget Fit &bull; 10% Popularity
            </p>
          </div>
          {isAuthenticated ? (
            <Link to="/profile" className="btn btn-accent btn-sm">
              Tune My Preferences
            </Link>
          ) : (
            <Link to="/login" className="btn btn-accent btn-sm">
              Sign In for Personalized Picks
            </Link>
          )}
        </div>
      </div>

      {/* Personalized Section */}
      <section className="mb-5">
        <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <FaBrain className="text-primary" /> Personalized For You
        </h4>
        {!isAuthenticated ? (
          <div className="alert alert-light border">
            <Link to="/login" className="fw-semibold">Sign in</Link> and set your preferred categories &amp; budget in your profile to unlock personalized AI scoring.
          </div>
        ) : personalized.length === 0 ? (
          <div className="alert alert-light border">
            No personalized recommendations available yet. Update your preferences or browse products to build your profile.
          </div>
        ) : (
          renderGrid(personalized)
        )}
      </section>

      {/* Most Positively Reviewed */}
      {positiveReviewed.length > 0 && (
        <section className="mb-5">
          <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaHeart className="text-success" /> Most Positively Reviewed (SVM + VADER)
          </h4>
          {renderGrid(positiveReviewed)}
        </section>
      )}

      {/* Top Rated */}
      {topRated.length > 0 && (
        <section className="mb-5">
          <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaStar className="text-warning" /> Top-Rated Products
          </h4>
          {renderGrid(topRated)}
        </section>
      )}

      {/* Trending */}
      {trending.length > 0 && (
        <section className="mb-5">
          <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaFire className="text-accent" /> Trending Products
          </h4>
          {renderGrid(trending)}
        </section>
      )}

      {/* Recommended by Category */}
      {categories.length > 0 && (
        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h4 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <FaLayerGroup className="text-primary" /> Recommended by Category
            </h4>
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
          </div>
          {categoryProducts.length === 0 ? (
            <div className="alert alert-light border">No products found in this category yet.</div>
          ) : (
            renderGrid(categoryProducts)
          )}
        </section>
      )}
    </div>
  );
}

export default Recommendations;
