// src/screens/AuthScreen.jsx
import React, { useState } from 'react';
import { Card, FormInput, ActionButton } from '../components/ui/Layout';

const AuthScreen = ({ onNext }) => {
  // 1. Initialize with EMPTY strings so the user MUST fill them
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    village: '',
    taluka: '',
    district: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleRegister = async () => {
    // 2. Validation: Check if ANY field is empty
    if (!formData.name || !formData.mobile || !formData.village || !formData.taluka || !formData.district) {
      alert("Please fill in all fields (Name, Mobile, Village, Taluka, District)");
      return;
    }

    setLoading(true);
    console.log("🚀 Sending User Input to Blockchain...");

    try {
      const response = await fetch('http://localhost:3000/api/farmer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          mobile: formData.mobile,
          village: formData.village,
          taluka: formData.taluka,
          district: formData.district,
          fpo_name: "Sahyadri FPO", // You can keep this or make it an input too
          consent: true
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log("✅ Identity Created:", result.farmerId);
        onNext(result.farmerId); 
      } else {
        alert("❌ Registration Failed: " + (result.error || "Unknown Error"));
      }
    } catch (error) {
      console.error("Network Error:", error);
      alert("❌ Could not connect to API. Is 'node index.js' running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.screenWrapper}>
      <Card title="Farmer Registration" subtitle="Create your secure blockchain identity">
        
        {/* NAME INPUT */}
        <FormInput 
          label="Full Name" 
          placeholder="Enter Name"
          value={formData.name} 
          onChange={(e) => handleChange('name', e.target.value)} 
        />
        
        {/* MOBILE INPUT */}
        <FormInput 
          label="Mobile Number" 
          placeholder="99999 99999" 
          keyboardType="numeric"
          value={formData.mobile}
          onChange={(e) => handleChange('mobile', e.target.value)}
        />

        {/* VILLAGE INPUT */}
        <FormInput 
          label="Village" 
          placeholder="Enter Village"
          value={formData.village} 
          onChange={(e) => handleChange('village', e.target.value)} 
        />

        <div style={{display: 'flex', gap: '10px'}}>
           {/* TALUKA INPUT (Was missing before) */}
           <FormInput 
             label="Taluka" 
             placeholder="Taluka"
             value={formData.taluka} 
             onChange={(e) => handleChange('taluka', e.target.value)} 
           />
           
           {/* DISTRICT INPUT */}
           <FormInput 
             label="District" 
             placeholder="District"
             value={formData.district} 
             onChange={(e) => handleChange('district', e.target.value)} 
           />
        </div>

        <ActionButton onClick={handleRegister} disabled={loading}>
          {loading ? "Registering..." : "Create Identity & Enter"}
        </ActionButton>
      
      </Card>
    </div>
  );
};

const styles = {
  screenWrapper: { maxWidth: '420px', margin: '0 auto', padding: '40px 20px' }
};

export default AuthScreen;