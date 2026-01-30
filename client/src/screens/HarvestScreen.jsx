import React, { useState } from 'react';
import { Card, FormInput, ActionButton } from "../components/ui/Layout";
import QRCode from "react-qr-code";
import axios from 'axios';

const HarvestScreen = ({ cropData, plotId, onFinish }) => {
  const [loading, setLoading] = useState(false);
  const [harvestData, setHarvestData] = useState({
    quantity: '',
    quality: 'Grade A',
    harvestDate: new Date().toISOString().split('T')[0]
  });
  const [batchId, setBatchId] = useState(null);

  // --- INTERNAL API LOGIC (No Import Needed) ---
  const mintBatch = async (payload) => {
    try {
      // Direct call to your backend
      const response = await axios.post('http://localhost:3000/api/mint-batch', payload);
      return response.data;
    } catch (error) {
      console.error("Harvest Error:", error);
      throw error;
    }
  };
  // ---------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await mintBatch({
        plotId: plotId, // Uses the ID passed from the previous screen
        cropType: cropData?.crop || "Unknown",
        quantity: harvestData.quantity,
        harvestDate: harvestData.harvestDate
      });

      if (result.success) {
        setBatchId(result.batchId);
      } else {
        alert("Harvest failed: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to Blockchain");
    } finally {
      setLoading(false);
    }
  };

  if (batchId) {
    return (
      <div className="text-center space-y-6">
        <div className="bg-green-100 p-4 rounded-lg text-green-800">
          <h3 className="font-bold text-lg">Harvest Registered!</h3>
          <p>Batch ID: {batchId}</p>
        </div>
        
        <div className="flex justify-center bg-white p-4 rounded-lg shadow-inner">
          <QRCode value={batchId} size={200} />
        </div>
        
        <p className="text-sm text-gray-500">
          Print this QR code and attach it to your grain bags.
        </p>

        <ActionButton onClick={onFinish}>
          Done
        </ActionButton>
      </div>
    );
  }

  return (
    <Card title="Harvest Crops">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-blue-50 p-3 rounded text-sm text-blue-800 mb-4">
          Harvesting <strong>{cropData?.crop}</strong> from Plot ID: {plotId?.substring(0, 8)}...
        </div>

        <FormInput 
          label="Quantity (kg)" 
          type="number" 
          value={harvestData.quantity}
          onChange={(e) => setHarvestData({...harvestData, quantity: e.target.value})}
          placeholder="e.g. 500"
          required
        />

        <FormInput 
          label="Harvest Date" 
          type="date" 
          value={harvestData.harvestDate}
          onChange={(e) => setHarvestData({...harvestData, harvestDate: e.target.value})}
          required
        />

        <div className="pt-2">
          <ActionButton type="submit" disabled={loading}>
            {loading ? "Registering on Blockchain..." : "Confirm Harvest"}
          </ActionButton>
        </div>
      </form>
    </Card>
  );
};

export default HarvestScreen;