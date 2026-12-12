import React from 'react';
import {
  FaBalanceScale,
  FaBrain,
  FaChartBar,
  FaHistory,
  FaRobot,
  FaShoppingBag,
  FaSignOutAlt,
  FaStar,
  FaTachometerAlt,
  FaUserCircle,
} from 'react-icons/fa';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout, totalCompareCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky-top shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-dark bg-brand-navy py-2">
        <div className="container-fluid px-3 px-lg-4">
          <Link className="navbar-brand navbar-brand-logo d-flex align-items-center gap-2 me-lg-4" to="/">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 bg-white text-primary"
              style={{ width: 34, height: 34 }}
            >
              <FaRobot />
            </span>
            <span>
              SmartShop <span className="text-accent">AI</span>
            </span>
          </Link>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse gap-3" id="mainNavbar">
            <div className="flex-grow-1 my-2 my-lg-0" style={{ maxWidth: 520 }}>
              <SearchBar />
            </div>

            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1" to="/products">
                  <FaShoppingBag size={14} /> Products
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1 fw-semibold text-warning" to="/smartbuy">
                  <FaRobot size={14} /> SmartBuy AI
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1" to="/recommendations">
                  <FaBrain size={14} /> AI Picks
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1" to="/sentiment-analysis">
                  <FaChartBar size={14} /> Sentiment Lab
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1" to="/reviews">
                  <FaStar size={14} /> Reviews
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center gap-1" to="/compare">
                  <FaBalanceScale size={14} /> Compare
                  {totalCompareCount > 0 && (
                    <span className="badge rounded-pill bg-warning text-dark ms-1">
                      {totalCompareCount}
                    </span>
                  )}
                </NavLink>
              </li>

              {isAuthenticated ? (
                <li className="nav-item dropdown ms-lg-2">
                  <button
                    className="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-2"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <FaUserCircle size={16} />
                    <span>{user?.firstName || 'Account'}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                    <li className="px-3 py-2 border-bottom">
                      <div className="fw-semibold small">
                        {user?.firstName} {user?.lastName}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {user?.email}
                      </div>
                    </li>
                    <li>
                      <Link className="dropdown-item d-flex align-items-center gap-2" to="/profile">
                        <FaUserCircle /> My Profile &amp; Preferences
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item d-flex align-items-center gap-2" to="/history">
                        <FaHistory /> Shopping History
                      </Link>
                    </li>
                    {isAdmin && (
                      <li>
                        <Link className="dropdown-item d-flex align-items-center gap-2 text-primary fw-semibold" to="/admin/dashboard">
                          <FaTachometerAlt /> Admin Dashboard
                        </Link>
                      </li>
                    )}
                    <li>
                      <hr className="dropdown-divider" />
                    </li>
                    <li>
                      <button
                        className="dropdown-item d-flex align-items-center gap-2 text-danger"
                        onClick={handleLogout}
                      >
                        <FaSignOutAlt /> Logout
                      </button>
                    </li>
                  </ul>
                </li>
              ) : (
                <li className="nav-item d-flex align-items-center gap-2 ms-lg-2 mt-2 mt-lg-0">
                  <Link className="btn btn-outline-light btn-sm px-3" to="/login">
                    Login
                  </Link>
                  <Link className="btn btn-accent btn-sm px-3" to="/register">
                    Register
                  </Link>
                  <Link className="nav-link small text-white-50" to="/admin/login">
                    Admin
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
