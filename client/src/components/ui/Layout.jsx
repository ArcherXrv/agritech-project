import React from 'react';

export const Card = ({ children, title, subtitle }) => (
  <div style={{ backgroundColor: '#FFF', borderRadius: '24px', border: '1px solid #EBEBEB', boxShadow: '0 6px 16px rgba(0,0,0,0.04)', overflow: 'hidden', marginBottom: '20px' }}>
    <div style={{ padding: '24px' }}>
      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#222' }}>{title}</h3>
      <p style={{ margin: '4px 0 20px', fontSize: '0.9rem', color: '#717171' }}>{subtitle}</p>
      {children}
    </div>
  </div>
);

export const FormInput = ({ label, ...props }) => (
  <div style={{ marginBottom: '18px' }}>
    <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', marginBottom: '6px', color: '#222', textTransform: 'uppercase' }}>{label}</label>
    <input style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #B0B0B0', fontSize: '15px', boxSizing: 'border-box', backgroundColor: '#F7F7F7', color: '#222', outline: 'none' }} {...props} />
  </div>
);

export const ActionButton = ({ children, loading, ...props }) => (
  <button disabled={loading} style={{ width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: '#1D4D35', color: '#FFF', fontWeight: '700', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }} {...props}>
    {loading ? 'Processing Ledger...' : children}
  </button>
);