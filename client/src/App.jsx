import React, { useState } from 'react';
// Import the new screens we developed
import AuthScreen from './screens/AuthScreen';
import ProfileScreen from './screens/ProfileScreen';
import PlotScreen from './screens/PlotScreen';
import CropLogScreen from './screens/CropLogScreen';
import HarvestScreen from './screens/HarvestScreen';

const App = () => {
  // Logic: 0: Auth, 1: Profile, 2: Plot, 3: Crop, 4: Harvest
  const [journeyStep, setJourneyStep] = useState(0);
  const [sessionData, setSessionData] = useState({
    farmerId: null,
    plotId: null,
    cropData: null
  });

  // Navigation Handler
  const nextStep = (newData) => {
    setSessionData({ ...sessionData, ...newData });
    setJourneyStep((prev) => prev + 1);
  };

  const resetJourney = () => {
    setJourneyStep(0);
    setSessionData({});
  };

  return (
    <div style={styles.pwaShell}>
      {/* PHASE 6: PROVENANCE HEADER */}
      <div style={styles.statusBar}>
        <span>AgriTrace Farmer Node</span>
        <span style={styles.statusDot}>● Online</span>
      </div>

      {/* DYNAMIC SCREEN INJECTION */}
      <main style={styles.main}>
        {journeyStep === 0 && <AuthScreen onNext={(mobile) => nextStep({ mobile })} />}
        
        {journeyStep === 1 && <ProfileScreen onNext={(profile) => nextStep({ profile })} />}
        
        {journeyStep === 2 && <PlotScreen onNext={(plot) => nextStep({ plotId: plot.survey })} />}
        
        {journeyStep === 3 && <CropLogScreen onNext={(crop) => nextStep({ cropData: crop })} />}
        
        {journeyStep === 4 && (
          <HarvestScreen 
            cropData={sessionData.cropData} 
            onFinish={resetJourney} 
          />
        )}
      </main>
    </div>
  );
};

const styles = {
  pwaShell: {
    maxWidth: '450px',
    margin: '0 auto',
    minHeight: '100vh',
    backgroundColor: '#FBFCFA',
    boxShadow: '0 0 20px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column'
  },
  statusBar: {
    padding: '12px 20px',
    backgroundColor: '#FFF',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
    fontWeight: '800',
    color: '#717171',
    textTransform: 'uppercase',
    borderBottom: '1px solid #EEE'
  },
  statusDot: { color: '#1D4D35' },
  main: { flex: 1, display: 'flex', flexDirection: 'column' }
};

export default App;