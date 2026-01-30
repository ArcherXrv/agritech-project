// src/screens/ProfileScreen.jsx
import React, { useState } from 'react';
import { Card, FormInput, ActionButton } from '../components/ui/Layout';

const ProfileScreen = ({ onNext }) => {
  const [profile, setProfile] = useState({ name: '', village: '', fpo: '' });

  return (
    <div style={styles.screenWrapper}>
      <Card title="Your Profile" subtitle="Establish your verified digital node.">
        <FormInput 
          label="Full Name" 
          placeholder="e.g. Ramesh Chandra" 
          onChange={(e) => setProfile({...profile, name: e.target.value})}
        />
        <FormInput 
          label="Village / Taluka" 
          placeholder="e.g. Mangalwedha, Sangli" 
          onChange={(e) => setProfile({...profile, village: e.target.value})}
        />
        
        <div style={styles.dropdownGroup}>
          <label style={styles.label}>Link FPO / Cooperative</label>
          <select style={styles.select} onChange={(e) => setProfile({...profile, fpo: e.target.value})}>
            <option value="">Select FPO...</option>
            <option value="MAHA_01">Maharashtra Grapes Growers</option>
            <option value="PUNE_02">Pune Organic Collective</option>
          </select>
        </div>

        <ActionButton onClick={() => onNext(profile)}>Save & Continue</ActionButton>
      </Card>
    </div>
  );
};

const styles = {
  screenWrapper: { maxWidth: '420px', margin: '0 auto', padding: '20px' },
  dropdownGroup: { marginBottom: '24px' },
  label: { fontSize: '11px', fontWeight: '900', color: '#222', marginBottom: '8px', display: 'block', textTransform: 'uppercase' },
  select: { width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #B0B0B0', backgroundColor: '#F7F7F7', fontSize: '16px' }
};

export default ProfileScreen;