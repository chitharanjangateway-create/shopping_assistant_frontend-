import React, { useEffect, useState } from 'react';
import { FaArrowRight, FaBrain, FaChartLine, FaFire, FaRobot, FaShieldAlt, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import ReviewCard from '../components/ReviewCard';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import recommendationService from '../services/recommendationService';
import reviewService from '../services/reviewService';

export function Home() {
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [aiRecommended, setAiRecommended] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      setLoading(true);
      const [catRes, prodRes, topRes, trendRes, persRes] = await Promise.allSettled([
        productService.getCategories(),
        productService.getProducts({ limit: 8, sortBy: 'createdAt', sortOrder: 'desc' }),
        recommendationService.getTopRated({ limit: 4 }),
        recommendationService.getTrending({ limit: 4 }),
        isAuthenticated ? recommendationService.getPersonalized({ limit: 4 }) : Promise.resolve(null),
      ]);

      if (!active) return;

      if (catRes.status === 'fulfilled') setCategories(catRes.value?.data || []);
      if (prodRes.status === 'fulfilled') {
        const items = prodRes.value?.data || [];
        setFeatured(items.slice(0, 4));
        const reviewTargets = items.slice(0, 3).map((p) => reviewService.getProductReviews(p._id));
        Promise.allSettled(reviewTargets).then((revResults) => {
          if (!active) return;
          const collected = revResults
            .filter((r) => r.status === 'fulfilled')
            .flatMap((r) => r.value?.data?.reviews || []);
          setRecentReviews(collected.slice(0, 3));
        });
      }
      if (topRes.status === 'fulfilled') setTopRated(topRes.value?.data || []);
      if (trendRes.status === 'fulfilled') setTrending(trendRes.value?.data || []);
      if (persRes.status === 'fulfilled' && persRes.value?.data) {
        setAiRecommended(persRes.value.data);
      }

      setLoading(false);
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (loading) {
    return <LoadingSpinner text="Loading SmartShop AI storefront..." />;
  }

  return (
    <div className="container py-4">
      {/* Hero Banner */}
      <section className="hero-banner p-4 p-md-5 mb-4 shadow-sm">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge hero-chip text-white px-3 py-2 mb-3">
              <FaRobot className="me-2 text-accent" />
              Powered by SVM Classification &amp; VADER NLP
            </span>
            <h1 className="display-6 fw-bold mb-3">
              Shop Smarter with Real-Time AI Review Sentiment &amp; Personalized Rankings
            </h1>
            <p className="lead text-white-50 mb-4">
              Every customer review is analyzed with Support Vector Machine (SVM) and VADER Sentiment
              Scoring to surface genuinely trustworthy, top-performing products tailored to your budget and preferences.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/smartbuy" className="btn btn-accent btn-lg px-4">
                SmartBuy AI Analyzer <FaArrowRight className="ms-2" />
              </Link>
              <Link to="/products" className="btn btn-light btn-lg px-4 text-primary fw-semibold">
                Explore Products
              </Link>
              <Link to="/compare" className="btn btn-outline-light btn-lg px-4">
                Cross-Store Compare
              </Link>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="row g-3">
              <div className="col-6">
                <div className="hero-chip rounded-4 p-3 h-100">
                  <FaBrain className="text-accent mb-2" size={24} />
                  <h6 className="fw-bold mb-1">SVM Model</h6>
                  <p className="small text-white-50 mb-0">TF-IDF + Support Vector Machine review polarity classification.</p>
                </div>
              </div>
              <div className="col-6">
                <div className="hero-chip rounded-4 p-3 h-100">
                  <FaChartLine className="text-accent mb-2" size={24} />
                  <h6 className="fw-bold mb-1">VADER NLP</h6>
                  <p className="small text-white-50 mb-0">Compound, positive, neutral &amp; negative emotional intensity.</p>
                </div>
              </div>
              <div className="col-6">
                <div className="hero-chip rounded-4 p-3 h-100">
                  <FaStar className="text-accent mb-2" size={24} />
                  <h6 className="fw-bold mb-1">Weighted Rank</h6>
                  <p className="small text-white-50 mb-0">Transparent 0-100 score combining ratings, sentiment &amp; budget.</p>
                </div>
              </div>
              <div className="col-6">
                <div className="hero-chip rounded-4 p-3 h-100">
                  <FaShieldAlt className="text-accent mb-2" size={24} />
                  <h6 className="fw-bold mb-1">Smart Compare</h6>
                  <p className="small text-white-50 mb-0">Side-by-side price, specs, and sentiment comparison.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Browse Categories</h2>
          <Link to="/products" className="text-decoration-none fw-semibold small">
            View All <FaArrowRight />
          </Link>
        </div>
        {categories.length === 0 ? (
          <div className="alert alert-light border">No categories available yet. Seed or add categories from Admin.</div>
        ) : (
          <div className="d-flex gap-2 overflow-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?categoryId=${cat._id}`}
                className="category-pill-btn text-decoration-none d-inline-flex align-items-center gap-2"
              >
                <span>{cat.categoryName}</span>
                {typeof cat.productCount === 'number' && (
                  <span className="badge rounded-pill text-bg-light border">{cat.productCount}</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Personalized AI Picks (when logged in & available) */}
      {aiRecommended.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">
                <FaBrain className="text-primary me-2" />
                AI-Recommended For You
              </h2>
              <p className="text-muted small mb-0">
                Ranked using your category &amp; budget preferences, ratings, and review sentiment
              </p>
            </div>
            <Link to="/recommendations" className="btn btn-outline-primary btn-sm">
              See All AI Picks
            </Link>
          </div>
          <div className="row g-3">
            {aiRecommended.map((item) => {
              const prod = item.product || item;
              return (
                <div className="col-sm-6 col-lg-3" key={prod._id}>
                  <ProductCard
                    product={prod}
                    recommendationMeta={{
                      recommendationScore: item.recommendationScore,
                      recommendationReason: item.recommendationReason,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Featured Products</h2>
          <Link to="/products" className="text-decoration-none fw-semibold small">
            Shop Catalog <FaArrowRight />
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="alert alert-light border">No products found yet. Run the database seed script or add products as Admin.</div>
        ) : (
          <div className="row g-3">
            {featured.map((product) => (
              <div className="col-sm-6 col-lg-3" key={product._id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trending & Top Rated */}
      {trending.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">
              <FaFire className="text-accent me-2" /> Trending Now
            </h2>
            <Link to="/recommendations" className="text-decoration-none fw-semibold small">
              Explore Trends <FaArrowRight />
            </Link>
          </div>
          <div className="row g-3">
            {trending.map((item) => {
              const prod = item.product || item;
              return (
                <div className="col-sm-6 col-lg-3" key={prod._id}>
                  <ProductCard
                    product={prod}
                    recommendationMeta={
                      item.recommendationScore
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
        </section>
      )}

      {topRated.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">
              <FaStar className="text-warning me-2" /> Top-Rated Products
            </h2>
            <Link to="/products?sortBy=rating&sortOrder=desc" className="text-decoration-none fw-semibold small">
              Top Rated <FaArrowRight />
            </Link>
          </div>
          <div className="row g-3">
            {topRated.map((item) => {
              const prod = item.product || item;
              return (
                <div className="col-sm-6 col-lg-3" key={prod._id}>
                  <ProductCard product={prod} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Customer Reviews Highlight */}
      {recentReviews.length > 0 && (
        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Verified AI-Analyzed Customer Reviews</h2>
            <Link to="/reviews" className="text-decoration-none fw-semibold small">
              Explore Reviews <FaArrowRight />
            </Link>
          </div>
          <div className="row g-3">
            {recentReviews.map((rev) => (
              <div className="col-lg-4" key={rev._id}>
                <ReviewCard review={rev} showProductName />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;
