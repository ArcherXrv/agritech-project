import React, { useState, useEffect } from 'react';
import { api } from './api/client';
import { Card, ActionButton, FormInput } from './components/ui/Layout';

// PHASE 3: ADMIN TEMPLATES (Typically fetched from an /api/templates endpoint)
const CROP_TEMPLATES = {
  jowar: { label: "Jowar", qualityFields: [{ name: 'moisture', label: 'Moisture %', type: 'number' }] },
  grapes: { label: "Grapes", qualityFields: [{ name: 'brix', label: 'Brix Level', type: 'number' }, { name: 'mrl', label: 'MRL Report Status', type: 'text' }] },
  cotton: { label: "Cotton", qualityFields: [{ name: 'staple', label: 'Staple Length (mm)', type: 'number' }] }
};

const FarmerDashboard = () => {
  // App State
  const [view, setView] = useState('enrollment'); // enrollment | harvest | exporter
  const [farmers, setFarmers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ msg: '', type: '' });

  // Phase 1: Farmer State
  const [farmerForm, setFarmerForm] = useState({ name: '', mobile: '', village: '', consent: false });

  // Phase 4: Harvest State (Adaptive)
  const [selectedCrop, setSelectedCrop] = useState('');
  const [harvestForm, setHarvestForm] = useState({ farmer_id: '', qty: '', date: '' });
  const [qualitySpecs, setQualitySpecs] = useState({});

  // Phase 5: Exporter State (Aggregation)
  const [selectedForMerge, setSelectedForMerge] = useState([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [fRes, bRes] = await Promise.all([api.getFarmers(), api.getAllBatches()]);
      if (fRes.success) setFarmers(fRes.data);
      if (bRes.success) setBatches(bRes.data);
    } catch (err) { console.error("Sync Error:", err); }
  };

  const handleFarmerOnboard = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.registerFarmer(farmerForm);
      setStatus({ msg: 'Identity Anchored to HLF', type: 'success' });
      loadInitialData();
      setFarmerForm({ name: '', mobile: '', village: '', consent: false });
    } catch (err) { setStatus({ msg: err, type: 'error' }); }
    finally { setLoading(false); }
  };

  const handleHarvestSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...harvestForm, crop: selectedCrop, specs: qualitySpecs };
    try {
      await api.createBatch(payload);
      setStatus({ msg: 'Batch Created Successfully', type: 'success' });
      loadInitialData();
    } catch (err) { setStatus({ msg: err, type: 'error' }); }
    finally { setLoading(false); }
  };

  const handleAggregation = async () => {
    setLoading(true);
    try {
      const res = await api.aggregateToMaster({ batchIds: selectedForMerge });
      setStatus({ msg: `Master Batch Created: ${res.data.masterId}`, type: 'success' });
      setSelectedForMerge([]);
      loadInitialData();
    } catch (err) { setStatus({ msg: err, type: 'error' }); }
    finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* PHASE 6 NAVIGATION */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>AgriTrace SaaS</h1>
            <p style={styles.subtitle}>Multi-Crop Blockchain Traceability</p>
          </div>
          <div style={styles.nav}>
            <button style={view === 'enrollment' ? styles.navBtnActive : styles.navBtn} onClick={() => setView('enrollment')}>1. Identity</button>
            <button style={view === 'harvest' ? styles.navBtnActive : styles.navBtn} onClick={() => setView('harvest')}>2. Harvest</button>
            <button style={view === 'exporter' ? styles.navBtnActive : styles.navBtn} onClick={() => setView('exporter')}>3. Export</button>
          </div>
        </header>

        <div style={styles.grid}>
          {/* LEFT: ACTION COLUMN */}
          <main>
            {view === 'enrollment' && (
              <Card title="Farmer Onboarding" subtitle="Phase 1: Secure Identity Registry">
                <form onSubmit={handleFarmerOnboard}>
                  <FormInput label="Full Name" value={farmerForm.name} onChange={e => setFarmerForm({...farmerForm, name: e.target.value})} required />
                  <FormInput label="Mobile" value={farmerForm.mobile} maxLength="10" onChange={e => setFarmerForm({...farmerForm, mobile: e.target.value})} required />
                  <FormInput label="Village" value={farmerForm.village} onChange={e => setFarmerForm({...farmerForm, village: e.target.value})} required />
                  <div style={styles.checkboxArea}>
                    <input type="checkbox" checked={farmerForm.consent} onChange={e => setFarmerForm({...farmerForm, consent: e.target.checked})} required />
                    <span style={styles.consentText}>I verify farmer provides ledger consent.</span>
                  </div>
                  <ActionButton loading={loading} type="submit">Complete Enrollment</ActionButton>
                </form>
              </Card>
            )}

            {view === 'harvest' && (
              <Card title="Adaptive Harvest Logger" subtitle="Phase 4: Field-Level Context">
                <form onSubmit={handleHarvestSubmit}>
                  <label style={styles.label}>Select Farmer</label>
                  <select style={styles.select} onChange={e => setHarvestForm({...harvestForm, farmer_id: e.target.value})}>
                    <option>Choose Farmer...</option>
                    {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>

                  <label style={styles.label}>Crop Template</label>
                  <select style={styles.select} onChange={e => setSelectedCrop(e.target.value)}>
                    <option value="">Select Crop...</option>
                    {Object.keys(CROP_TEMPLATES).map(k => <option key={k} value={k}>{CROP_TEMPLATES[k].label}</option>)}
                  </select>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <FormInput label="Qty (Quintals)" type="number" onChange={e => setHarvestForm({...harvestForm, qty: e.target.value})} />
                    <FormInput label="Date" type="date" onChange={e => setHarvestForm({...harvestForm, date: e.target.value})} />
                  </div>

                  {selectedCrop && (
                    <div style={styles.dynamicBox}>
                      <p style={styles.dynamicLabel}>{selectedCrop.toUpperCase()} QUALITY PARAMS</p>
                      {CROP_TEMPLATES[selectedCrop].qualityFields.map(field => (
                        <FormInput key={field.name} label={field.label} type={field.type} onChange={e => setQualitySpecs({...qualitySpecs, [field.name]: e.target.value})} />
                      ))}
                    </div>
                  )}
                  <ActionButton loading={loading} type="submit" disabled={!selectedCrop}>Commit Harvest</ActionButton>
                </form>
              </Card>
            )}

            {view === 'exporter' && (
              <Card title="Batch Aggregation" subtitle="Phase 5: Create Master Export Lot">
                <div style={styles.aggregationSummary}>
                  <p>Selected Lots: <b>{selectedForMerge.length}</b></p>
                  <ActionButton loading={loading} onClick={handleAggregation} disabled={selectedForMerge.length === 0}>Generate Master Batch</ActionButton>
                </div>
                <div style={styles.batchList}>
                  {batches.map(b => (
                    <div key={b.id} style={{...styles.batchItem, borderColor: selectedForMerge.includes(b.id) ? '#1D4D35' : '#EEE'}} onClick={() => {
                      setSelectedForMerge(prev => prev.includes(b.id) ? prev.filter(i => i !== b.id) : [...prev, b.id]);
                    }}>
                      <div style={{fontWeight: '700'}}>{b.crop} - {b.qty} Qtl</div>
                      <div style={{fontSize: '12px', color: '#666'}}>Farmer ID: {b.farmer_id}</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
            {status.msg && <div style={{...styles.status, color: status.type === 'success' ? '#1D4D35' : '#C13515'}}>{status.msg}</div>}
          </main>

          {/* RIGHT: REGISTRY COLUMN */}
          <aside>
            <Card title="Live Network Registry" subtitle="Verified state proofs on HLF">
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tr}>
                    <th style={styles.th}>Producer</th>
                    <th style={styles.th}>Location</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {farmers.map(f => (
                    <tr key={f.id} style={styles.tr}>
                      <td style={styles.td}><b>{f.name}</b></td>
                      <td style={styles.td}>{f.village}</td>
                      <td style={styles.td}><span style={styles.badge}>On-Chain</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { backgroundColor: '#FBFCFA', minHeight: '100vh', padding: '40px 20px', fontFamily: 'Inter, sans-serif' },
  container: { maxWidth: '1200px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' },
  title: { fontSize: '28px', fontWeight: '800', color: '#1D4D35', margin: 0 },
  subtitle: { fontSize: '14px', color: '#717171', margin: 0 },
  nav: { display: 'flex', gap: '8px', backgroundColor: '#EBEBEB', padding: '4px', borderRadius: '12px' },
  navBtn: { padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', color: '#717171', background: 'transparent' },
  navBtnActive: { padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', color: '#1D4D35', background: '#FFF', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '40px' },
  checkboxArea: { display: 'flex', gap: '10px', alignItems: 'center', margin: '20px 0' },
  consentText: { fontSize: '13px', color: '#444' },
  label: { fontSize: '11px', fontWeight: '800', display: 'block', marginBottom: '6px', color: '#222', textTransform: 'uppercase' },
  select: { width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #B0B0B0', marginBottom: '20px', outline: 'none' },
  dynamicBox: { backgroundColor: '#F0F4F1', padding: '20px', borderRadius: '16px', marginBottom: '20px' },
  dynamicLabel: { fontSize: '10px', fontWeight: '900', color: '#1D4D35', marginBottom: '15px' },
  aggregationSummary: { padding: '15px', backgroundColor: '#F8F9FA', borderRadius: '12px', marginBottom: '20px' },
  batchList: { maxHeight: '400px', overflowY: 'auto' },
  batchItem: { padding: '15px', border: '2px solid', borderRadius: '12px', marginBottom: '10px', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px', fontSize: '11px', color: '#717171', textAlign: 'left', textTransform: 'uppercase' },
  td: { padding: '16px 12px', borderBottom: '1px solid #EEE', fontSize: '14px' },
  badge: { backgroundColor: '#EBF2ED', color: '#1D4D35', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: '800' },
  status: { marginTop: '15px', textAlign: 'center', fontWeight: '700' }
};

export default FarmerDashboard;