// src/screens/PlotScreen.jsx
import React, { useState } from 'react';
import { Card, FormInput, ActionButton } from '../components/ui/Layout';

const PlotScreen = ({ onNext }) => {
  const [gps, setGps] = useState(null);
  const [survey, setSurvey] = useState('');

  const captureGPS = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  return (
    <div style={styles.screenWrapper}>
      <Card title="Land Record" subtitle="Link this season to a specific piece of earth.">
        <FormInput 
          label="Survey / Gat Number" 
          placeholder="Enter Land ID" 
          onChange={(e) => setSurvey(e.target.value)}
        />

        <div style={gps ? styles.gpsActive : styles.gpsBox}>
          <p style={styles.gpsInfo}>
            {gps ? `📍 GPS Fixed: ${gps.lat.toFixed(4)}, ${gps.lng.toFixed(4)}` : "GPS Coordinates Required"}
          </p>
          <button style={styles.gpsBtn} onClick={captureGPS}>
            {gps ? "Update Location" : "Capture My Location"}
          </button>
        </div>

        <div style={styles.soilGrid}>
          <FormInput label="pH Level" placeholder="7.0" />
          <FormInput label="Organic Carbon" placeholder="0.5%" />
        </div>

        <ActionButton disabled={!gps || !survey} onClick={() => onNext({ survey, gps })}>
          Mint Plot ID on Ledger
        </ActionButton>
      </Card>
    </div>
  );
};

const styles = {
  screenWrapper: { maxWidth: '420px', margin: '0 auto', padding: '20px' },
  gpsBox: { padding: '24px', backgroundColor: '#F8F8F8', borderRadius: '16px', border: '1px dashed #DDD', textAlign: 'center', marginBottom: '24px' },
  gpsActive: { padding: '24px', backgroundColor: '#EBF2ED', borderRadius: '16px', border: '1px solid #1D4D35', textAlign: 'center', marginBottom: '24px' },
  gpsInfo: { fontSize: '12px', fontWeight: '800', color: '#1D4D35', margin: '0 0 12px' },
  gpsBtn: { backgroundColor: '#1D4D35', color: '#FFF', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: '700' },
  soilGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '10px' }
};

export default PlotScreen;