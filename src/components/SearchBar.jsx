import React, { useEffect, useRef, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce';
import { resolveAssetUrl } from '../services/api';
import productService from '../services/productService';

export function SearchBar({ initialQuery = '', placeholder = 'Search products, brands, or categories...' }) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 280);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    let active = true;
    setSearching(true);
    productService
      .searchProducts(trimmed, { limit: 6 })
      .then((res) => {
        if (active) {
          setSuggestions(res.data?.suggestions || []);
          setOpen(true);
        }
      })
      .catch(() => {
        if (active) setSuggestions([]);
      })
      .finally(() => {
        if (active) setSearching(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  const handleSelectSuggestion = (item) => {
    setOpen(false);
    setQuery(item.productName);
    navigate(`/products/${item._id}`);
  };

  return (
    <div ref={wrapperRef} className="position-relative w-100">
      <form onSubmit={handleSubmit} className="d-flex">
        <div className="input-group">
          <input
            type="search"
            className="form-control border-0 shadow-none"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            aria-label="Search products"
          />
          <button className="btn btn-accent px-3" type="submit" aria-label="Search">
            <FaSearch />
          </button>
        </div>
      </form>

      {open && (suggestions.length > 0 || searching) && (
        <div className="search-suggestions-box text-dark">
          {searching && (
            <div className="px-3 py-2 small text-muted">Searching products...</div>
          )}
          {!searching &&
            suggestions.map((item) => (
              <div
                key={item._id}
                className="search-suggestion-item d-flex align-items-center gap-3 px-3 py-2 border-bottom"
                onClick={() => handleSelectSuggestion(item)}
              >
                <img
                  src={resolveAssetUrl(item.productImage)}
                  alt={item.productName}
                  style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }}
                />
                <div className="flex-grow-1 overflow-hidden">
                  <div className="fw-semibold small text-truncate">{item.productName}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {item.brand} &bull; {item.categoryName}
                  </div>
                </div>
                <span className="fw-bold text-primary small">
                  ${Number(item.finalPrice || 0).toFixed(2)}
                </span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
