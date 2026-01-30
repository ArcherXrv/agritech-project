import React from 'react';

// Card: Airbnb-style floating container
export const Card = ({ children, title, subtitle }) => (
  <div style={styles.card}>
    {title && (
      <div style={styles.cardHeader}>
        <h3 style={styles.cardTitle}>{title}</h3>
        {subtitle && <p style={styles.cardSubtitle}>{subtitle}</p>}
      </div>
    )}
    <div style={styles.cardBody}>{children}</div>
  </div>
);

// Input: Clean, focused, and elegant
export const FormInput = ({ label, ...props }) => (
  <div style={styles.fieldGroup}>
    <label style={styles.label}>{label}</label>
    <input style={styles.input} {...props} />
  </div>
);

// Button: The "Primary Action" emerald pill
export const ActionButton = ({ children, loading, ...props }) => (
  <button
    disabled={loading}
    style={{
      ...styles.button,
      backgroundColor: loading ? '#A7C4B5' : '#1D4D35', // Deep Forest Green
      transform: loading ? 'none' : 'scale(1)',
    }}
    {...props}
  >
    {loading ? 'Authenticating...' : children}
  </button>
);

const styles = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    border: '1px solid #EBEBEB',
    boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
    transition: 'box-shadow 0.2s ease-in-out',
    overflow: 'hidden'
  },
  cardHeader: { padding: '24px 24px 0 24px' },
  cardTitle: { margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#222222' },
  cardSubtitle: { margin: '4px 0 0', fontSize: '0.9rem', color: '#717171' },
  cardBody: { padding: '24px' },
  fieldGroup: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '12px', fontWeight: '800', marginBottom: '8px', color: '#222222', textTransform: 'uppercase' },
  input: {
    width: '100%',
    padding: '14px',
    borderRadius: '12px',
    border: '1px solid #B0B0B0',
    fontSize: '16px',
    color: '#222222',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border 0.2s ease'
  },
  button: {
    width: '100%',
    color: '#FFFFFF',
    padding: '16px',
    borderRadius: '12px',
    border: 'none',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)'
  }
};