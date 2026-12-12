import React from 'react';
import { FaBrain, FaRobot, FaShieldAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-brand-navy text-white pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <FaRobot className="text-accent" size={22} />
              <h5 className="fw-bold mb-0">SmartShop AI</h5>
            </div>
            <p className="text-white-50 small mb-3">
              AI-Based Smart Shopping Assistant powered by Support Vector Machine (SVM) classification,
              NLTK VADER sentiment scoring, and transparent preference-driven product recommendations.
            </p>
            <div className="d-flex gap-3 small text-white-50">
              <span><FaBrain className="me-1 text-accent" /> SVM + TF-IDF</span>
              <span><FaShieldAlt className="me-1 text-accent" /> VADER NLP</span>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3">Shop</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link className="text-white-50 text-decoration-none" to="/products">All Products</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/recommendations">AI Recommendations</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/compare">Compare Products</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/reviews">Customer Reviews</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold mb-3">AI &amp; Account</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link className="text-white-50 text-decoration-none" to="/sentiment-analysis">Sentiment Analysis Lab</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/profile">Profile &amp; Preferences</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/history">Shopping History</Link></li>
              <li><Link className="text-white-50 text-decoration-none" to="/admin/login">Admin Console</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="fw-bold mb-3">How AI Ranks Products</h6>
            <p className="text-white-50 small mb-1">
              30% Rating &bull; 25% Positive Sentiment &bull; 20% Category Match &bull; 15% Budget Fit &bull; 10% Popularity
            </p>
            <p className="text-white-50 small mb-0">
              Built with React, Bootstrap 5, Python Flask, MongoDB Atlas, Scikit-learn, and NLTK.
            </p>
          </div>
        </div>

        <hr className="border-secondary my-4" />
        <div className="d-flex flex-wrap justify-content-between align-items-center small text-white-50 gap-2">
          <span>&copy; {new Date().getFullYear()} AI-Based Smart Shopping Assistant. Academic Project.</span>
          <span>Flask REST API + MongoDB + SVM &amp; VADER</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
