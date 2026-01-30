// src/screens/CropLogScreen.jsx
import React, { useState } from 'react';
import { Card, FormInput, ActionButton } from '../components/ui/Layout';

const CropLogScreen = ({ onNext }) => {
  const [cropData, setCropData] = useState({
    type: '',
    variety: '',
    seedSource: '',
    irrigation: 'Rainfed',
    pesticideUsed: false,
    lastSprayDate: ''
  });

  const crops = [
    { id: 'jowar', label: 'Jowar (Sorghum)', icon: '🌾' },
    { id: 'grapes', label: 'Grapes', icon: '🍇' },
    { id: 'cotton', label: 'Cotton', icon: '☁️' }
  ];

  return (
    <div style={styles.screenWrapper}>
      <Card title="Crop Configuration" subtitle="Define the commodity and cultivation practices.">
        
        {/* STEP 1: CROP SELECTION GRID */}
        <label style={styles.label}>Select Commodity</label>
        <div style={styles.cropGrid}>
          {crops.map((c) => (
            <div 
              key={c.id} 
              onClick={() => setCropData({...cropData, type: c.id})}
              style={cropData.type === c.id ? styles.cropCardActive : styles.cropCard}
            >
              <span style={{ fontSize: '24px' }}>{c.icon}</span>
              <span style={styles.cropLabel}>{c.label}</span>
            </div>
          ))}
        </div>

        {cropData.type && (
          <div style={styles.adaptiveSection}>
            {/* STEP 2: SOWING LOG */}
            <FormInput 
              label="Variety / Hybrid Name" 
              placeholder="e.g. Maldandi" 
              onChange={(e) => setCropData({...cropData, variety: e.target.value})}
            />
            <FormInput 
              label="Seed Source" 
              placeholder="e.g. Authorized Dealer" 
              onChange={(e) => setCropData({...cropData, seedSource: e.target.value})}
            />

            {/* STEP 3: PRACTICE LOG (EXPORT CRITICAL) */}
            <div style={styles.divider} />
            <p style={styles.sectionTitle}>Immutable Practice Log</p>
            
            <div style={styles.dropdownGroup}>
              <label style={styles.label}>Irrigation Type</label>
              <select 
                style={styles.select} 
                onChange={(e) => setCropData({...cropData, irrigation: e.target.value})}
              >
                <option value="Rainfed">Rainfed</option>
                <option value="Drip">Drip Irrigation</option>
                <option value="Flood">Flood Irrigation</option>
              </select>
            </div>

            <div style={styles.toggleRow}>
              <span style={styles.toggleText}>Chemical Pesticide Used?</span>
              <input 
                type="checkbox" 
                style={styles.checkbox}
                onChange={(e) => setCropData({...cropData, pesticideUsed: e.target.checked})}
              />
            </div>

            {cropData.pesticideUsed && (
              <FormInput 
                label="Date of Last Spray" 
                type="date" 
                onChange={(e) => setCropData({...cropData, lastSprayDate: e.target.value})}
              />
            )}
          </div>
        )}

        <ActionButton 
          disabled={!cropData.type || !cropData.variety} 
          onClick={() => onNext(cropData)}
        >
          Lock Crop Summary
        </ActionButton>
      </Card>
    </div>
  );
};

const styles = {
  screenWrapper: { maxWidth: '420px', margin: '0 auto', padding: '20px' },
  cropGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '24px' },
  cropCard: { padding: '15px 10px', borderRadius: '16px', border: '1px solid #EBEBEB', textAlign: 'center', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px', transition: 'all 0.2s' },
  cropCardActive: { padding: '15px 10px', borderRadius: '16px', border: '2px solid #1D4D35', backgroundColor: '#F0FDF4', textAlign: 'center', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' },
  cropLabel: { fontSize: '11px', fontWeight: '800', color: '#222' },
  adaptiveSection: { marginTop: '10px', animation: 'fadeIn 0.4s ease-in' },
  divider: { height: '1px', backgroundColor: '#EEE', margin: '24px 0' },
  sectionTitle: { fontSize: '11px', fontWeight: '900', color: '#1D4D35', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.5px' },
  label: { fontSize: '11px', fontWeight: '900', color: '#222', marginBottom: '8px', display: 'block', textTransform: 'uppercase' },
  select: { width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #B0B0B0', backgroundColor: '#F7F7F7', fontSize: '16px', marginBottom: '20px' },
  toggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
  toggleText: { fontSize: '14px', fontWeight: '600', color: '#222' },
  checkbox: { width: '20px', height: '20px', accentColor: '#1D4D35' }
};

export default CropLogScreen;