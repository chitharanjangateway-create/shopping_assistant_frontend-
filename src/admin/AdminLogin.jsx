import React, { useState } from 'react';
import { FaLock, FaShieldAlt, FaSignInAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.email.trim() || !form.password) {
      toast.warning('Please enter admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ ...form, expectedRole: 'admin' });
      toast.success('Admin session authenticated.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid admin credentials.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-brand-navy py-5 px-3">
      <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5" style={{ maxWidth: 440, width: '100%' }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-white mb-3"
            style={{ width: 60, height: 60 }}
          >
            <FaShieldAlt size={26} />
          </div>
          <h1 className="h4 fw-bold mb-1">Admin Control Center</h1>
          <p className="text-muted small mb-0">
            Authorized personnel only — SmartShop AI Analytics &amp; Catalog
          </p>
        </div>

        {errorMsg && (
          <div className="alert alert-danger small py-2 mb-3" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Admin Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="admin@smartshop.ai"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-light"><FaLock className="text-muted" /></span>
              <input
                type="password"
                className="form-control"
                placeholder="Enter admin password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
            disabled={submitting}
          >
            <FaSignInAlt /> {submitting ? 'Signing In...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div className="text-center mt-4 small">
          <Link to="/" className="text-decoration-none text-muted">
            &larr; Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
