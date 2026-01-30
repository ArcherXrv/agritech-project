import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { transparencyApi } from './api/transparency';

const PublicTraceApp = () => {
  const { batchId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Phase 6: Provenance Fetcher
    const fetchStory = async () => {
      try {
        const result = await transparencyApi.getBatchStory(batchId || "SAMPLE_BATCH_101");
        setData(result.data);
      } catch (err) { console.error("Trace failed"); }
      finally { setLoading(false); }
    };
    fetchStory();
  }, [batchId]);

  if (loading) return <div style={styles.loader}>Verifying Ledger Proofs...</div>;

  return (
    <div style={styles.pwaContainer}>
      {/* 1. VISUAL STORYTELLING: HERO SECTION */}
      <section style={styles.hero}>
        <div style={styles.badge}>✓ 100% Traceable</div>
        <h1 style={styles.h1}>{data?.crop || "Premium Jowar"}</h1>
        <p style={styles.origin}>Origin: {data?.village || "Sangli, Maharashtra"}</p>
      </section>

      {/* 2. PROVENANCE TIMELINE (Phase 6 Core) */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Journey Timeline</h2>
        <div style={styles.timeline}>
          {data?.history.map((event, index) => (
            <div key={index} style={styles.timelineItem}>
              <div style={styles.timelineDot} />
              <div style={styles.timelineContent}>
                <div style={styles.eventDate}>{new Date(event.timestamp).toLocaleDateString()}</div>
                <div style={styles.eventAction}>{event.action}</div>
                <div style={styles.eventActor}>By: {event.actor}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TRUST ENGINE: QUALITY PROOFS */}
      <section style={styles.section}>
        <div style={styles.qualityCard}>
          <h2 style={styles.sectionTitle}>Quality Parameters</h2>
          <div style={styles.specsGrid}>
            {Object.entries(data?.specs || {}).map(([key, val]) => (
              <div key={key} style={styles.specItem}>
                <span style={styles.specLabel}>{key.replace('_', ' ')}</span>
                <span style={styles.specVal}>{val}</span>
              </div>
            ))}
          </div>
          <div style={styles.blockchainFooter}>
            <p>Immutable Proof Hash:</p>
            <code>{data?.txHash?.slice(0, 24)}...</code>
          </div>
        </div>
      </section>

      {/* 4. MAP INTEGRATION (Phase 4 GPS) */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Farm Origin</h2>
        <div style={styles.mapPlaceholder}>
           <div style={styles.mapOverlay}>
             <span>GPS: {data?.gps || "17.8543, 74.3421"}</span>
           </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>Secured by AgriTrace Hyperledger Fabric Network</p>
      </footer>
    </div>
  );
};

const styles = {
  pwaContainer: { maxWidth: '480px', margin: '0 auto', backgroundColor: '#FFF', minHeight: '100vh', fontFamily: 'Inter, sans-serif', color: '#222' },
  loader: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: '#1D4D35' },
  hero: { padding: '60px 24px 40px', background: 'linear-gradient(180deg, #1D4D35 0%, #2D5D45 100%)', color: '#FFF' },
  badge: { display: 'inline-block', padding: '6px 12px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '20px', fontSize: '12px', fontWeight: '700', marginBottom: '16px' },
  h1: { fontSize: '36px', margin: '0 0 8px', fontWeight: '800' },
  origin: { fontSize: '16px', opacity: 0.9 },
  section: { padding: '32px 24px' },
  sectionTitle: { fontSize: '18px', fontWeight: '800', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px' },
  timeline: { borderLeft: '2px solid #EBEBEB', marginLeft: '10px', paddingLeft: '24px' },
  timelineItem: { position: 'relative', marginBottom: '32px' },
  timelineDot: { position: 'absolute', left: '-31px', top: '4px', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#1D4D35', border: '4px solid #FFF' },
  eventDate: { fontSize: '12px', color: '#717171', fontWeight: '700' },
  eventAction: { fontSize: '16px', fontWeight: '700', margin: '4px 0' },
  eventActor: { fontSize: '13px', color: '#717171' },
  qualityCard: { backgroundColor: '#F7F7F7', padding: '24px', borderRadius: '24px' },
  specsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' },
  specItem: { display: 'flex', flexDirection: 'column' },
  specLabel: { fontSize: '11px', color: '#717171', textTransform: 'uppercase', fontWeight: '800' },
  specVal: { fontSize: '18px', fontWeight: '700', color: '#1D4D35' },
  blockchainFooter: { borderTop: '1px solid #EBEBEB', paddingTop: '15px', fontSize: '10px', color: '#AAA' },
  mapPlaceholder: { height: '200px', backgroundColor: '#E3EADF', borderRadius: '24px', position: 'relative', overflow: 'hidden', backgroundImage: 'url("https://maps.googleapis.com/maps/api/staticmap?center=17.8,74.3&zoom=10&size=400x200&sensor=false")' },
  mapOverlay: { position: 'absolute', bottom: '12px', left: '12px', backgroundColor: '#FFF', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  footer: { padding: '40px 24px', textAlign: 'center', fontSize: '12px', color: '#AAA' }
};

export default PublicTraceApp;