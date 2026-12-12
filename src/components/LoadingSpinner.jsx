import React from 'react';

export function LoadingSpinner({ text = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center py-5 ${
        fullHeight ? 'min-vh-100' : ''
      }`}
    >
      <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
        <span className="visually-hidden">{text}</span>
      </div>
      <p className="text-muted fw-medium mb-0">{text}</p>
    </div>
  );
}

export default LoadingSpinner;
