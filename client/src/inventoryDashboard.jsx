import React, { useState, useEffect } from 'react';
import axios from 'axios';

const InventoryDashboard = () => {
  const [batches, setBatches] = useState([]);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/batches');
      // LINE 11: Accessing res.data.data per production standards
      setBatches(res.data.data || []);
    } catch (err) {
      console.error("Inventory fetch failed", err);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>📦 Global Batch Inventory</h2>
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#1976d2', color: 'white' }}>
          <tr>
            <th>Batch ID</th>
            <th>Crop</th>
            <th>Quantity</th>
            <th>Farmer</th>
            <th>Proof</th>
          </tr>
        </thead>
        <tbody>
          {batches.map(b => (
            <tr key={b.batch_id}>
              <td>{b.batch_id.slice(-6)}</td>
              <td>{b.crop_name}</td>
              <td>{b.quantity_quintal} Qtl</td>
              <td>{b.farmer_name}</td>
              <td><button onClick={() => alert(`Blockchain Hash: ${b.blockchain_tx_id}`)}>Verify 🔗</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryDashboard;