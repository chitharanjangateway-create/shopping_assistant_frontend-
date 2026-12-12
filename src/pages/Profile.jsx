import React, { useEffect, useState } from 'react';
import { FaBrain, FaSave, FaSlidersH, FaUserCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import ReviewCard from '../components/ReviewCard';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import authService from '../services/authService';
import productService from '../services/productService';
import recommendationService from '../services/recommendationService';
import reviewService from '../services/reviewService';

export function Profile() {
  const { user, preferences, setUser, setPreferences } = useAuth();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [myRecommendations, setMyRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [prefsForm, setPrefsForm] = useState({
    preferredCategories: preferences?.preferredCategories || [],
    preferredBrands: preferences?.preferredBrands || [],
    minimumPrice: preferences?.minimumPrice ?? 0,
    maximumPrice: preferences?.maximumPrice ?? 2000,
    preferredRating: preferences?.preferredRating ?? 3.5,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    setProfileForm((prev) => ({
      ...prev,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    }));
  }, [user]);

  useEffect(() => {
    if (preferences) {
      setPrefsForm({
        preferredCategories: preferences.preferredCategories || [],
        preferredBrands: preferences.preferredBrands || [],
        minimumPrice: preferences.minimumPrice ?? 0,
        maximumPrice: preferences.maximumPrice ?? 2000,
        preferredRating: preferences.preferredRating ?? 3.5,
      });
    }
  }, [preferences]);

  useEffect(() => {
    Promise.allSettled([
      productService.getCategories(),
      productService.getBrands(),
      reviewService.getMyReviews(),
      recommendationService.getPersonalized({ limit: 4 }),
    ])
      .then(([catRes, brandRes, revRes, recRes]) => {
        if (catRes.status === 'fulfilled') setCategories(catRes.value?.data || []);
        if (brandRes.status === 'fulfilled') setBrands(brandRes.value?.data || []);
        if (revRes.status === 'fulfilled') setMyReviews(revRes.value?.data || []);
        if (recRes.status === 'fulfilled') setMyRecommendations(recRes.value?.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleSelection = (listKey, value) => {
    setPrefsForm((prev) => {
      const exists = prev[listKey].includes(value);
      return {
        ...prev,
        [listKey]: exists
          ? prev[listKey].filter((item) => item !== value)
          : [...prev[listKey], value],
      };
    });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone,
      };
      if (profileForm.newPassword.trim()) {
        payload.currentPassword = profileForm.currentPassword;
        payload.newPassword = profileForm.newPassword;
      }
      const res = await authService.updateProfile(payload);
      if (res.data?.user) {
        setUser(res.data.user);
        localStorage.setItem('smartshop_user', JSON.stringify(res.data.user));
      }
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePrefsSave = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const res = await authService.updatePreferences(prefsForm);
      if (res.data?.preferences) setPreferences(res.data.preferences);
      toast.success('AI shopping preferences updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading your profile & preferences..." />;

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-4 d-flex align-items-center gap-2">
        <FaUserCircle className="text-primary" /> My Profile &amp; Shopping Preferences
      </h1>

      <div className="row g-4 mb-5">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3">Personal Information</h5>
            <form onSubmit={handleProfileSave}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email (read-only)</label>
                <input type="email" className="form-control bg-light" value={user?.email || ''} disabled />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Last Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div className="border-top pt-3 mt-3 mb-3">
                <div className="small fw-bold text-muted mb-2">Change Password (optional)</div>
                <div className="row g-2">
                  <div className="col-6">
                    <input
                      type="password"
                      className="form-control form-control-sm"
                      placeholder="Current password"
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="password"
                      className="form-control form-control-sm"
                      placeholder="New password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <FaSave className="me-1" /> {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <FaSlidersH className="text-accent" /> AI Recommendation Preferences
            </h5>
            <form onSubmit={handlePrefsSave}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Preferred Categories</label>
                <div className="d-flex flex-wrap gap-2">
                  {categories.map((c) => {
                    const active = prefsForm.preferredCategories.includes(c._id);
                    return (
                      <button
                        type="button"
                        key={c._id}
                        onClick={() => toggleSelection('preferredCategories', c._id)}
                        className={`category-pill-btn ${active ? 'active' : ''}`}
                      >
                        {c.categoryName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Preferred Brands</label>
                <div className="d-flex flex-wrap gap-2">
                  {brands.map((brand) => {
                    const active = prefsForm.preferredBrands.includes(brand);
                    return (
                      <button
                        type="button"
                        key={brand}
                        onClick={() => toggleSelection('preferredBrands', brand)}
                        className={`category-pill-btn ${active ? 'active' : ''}`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Min Budget ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="0"
                    value={prefsForm.minimumPrice}
                    onChange={(e) => setPrefsForm({ ...prefsForm, minimumPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Max Budget ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="0"
                    value={prefsForm.maximumPrice}
                    onChange={(e) => setPrefsForm({ ...prefsForm, maximumPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Min Rating</label>
                  <select
                    className="form-select"
                    value={prefsForm.preferredRating}
                    onChange={(e) => setPrefsForm({ ...prefsForm, preferredRating: Number(e.target.value) })}
                  >
                    <option value={3}>3.0+ Stars</option>
                    <option value={3.5}>3.5+ Stars</option>
                    <option value={4}>4.0+ Stars</option>
                    <option value={4.5}>4.5+ Stars</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-accent" disabled={savingPrefs}>
                <FaSave className="me-1" /> {savingPrefs ? 'Updating...' : 'Save AI Preferences'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Recommendation History */}
      {myRecommendations.length > 0 && (
        <section className="mb-5">
          <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FaBrain className="text-primary" /> Your Latest AI Recommendations
          </h4>
          <div className="row g-3">
            {myRecommendations.map((item) => {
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

      {/* Review History */}
      <section>
        <h4 className="fw-bold mb-3">My Review History ({myReviews.length})</h4>
        {myReviews.length === 0 ? (
          <div className="alert alert-light border">You have not submitted any product reviews yet.</div>
        ) : (
          myReviews.map((rev) => <ReviewCard key={rev._id} review={rev} showProductName />)
        )}
      </section>
    </div>
  );
}

export default Profile;
