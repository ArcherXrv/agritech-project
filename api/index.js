require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const Joi = require('joi');

const app = express();

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- CONFIGURATION ---
const PORT = process.env.PORT || 3000;
const CHANNEL_NAME = process.env.CHANNEL_NAME || 'agrichannel';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'agritech';
const WALLET_PATH = path.join(process.cwd(), 'wallet');
// Ensure this path matches your local fabric-samples location
const CCP_PATH = path.resolve(__dirname, '..', 'fabric-samples', 'test-network', 'organizations', 'peerOrganizations', 'org1.example.com', 'connection-org1.json');

// --- DATABASE CONNECTION POOL ---
const pool = new Pool({
    user: process.env.DB_USER || 'archer',
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_NAME || 'agritech_db',
    password: process.env.DB_PASSWORD || 'password123',
    port: process.env.DB_PORT || 5432,
    max: 20
});

// --- HELPER: STANDARDIZED RESPONSE ---
const sendResponse = (res, status, success, data, error = null) => {
    return res.status(status).json({
        success,
        timestamp: new Date().toISOString(),
        data,
        error: error ? (error.message || error) : null
    });
};

// --- HELPER: BLOCKCHAIN CONNECTION ---
async function connectToNetwork(identityLabel) {
    if (!fs.existsSync(CCP_PATH)) throw new Error(`Connection profile not found at ${CCP_PATH}`);
    
    const ccp = JSON.parse(fs.readFileSync(CCP_PATH, 'utf8'));
    const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);
    const identity = await wallet.get(identityLabel);
    
    if (!identity) throw new Error(`Identity ${identityLabel} not found in wallet. Run enrollAdmin.js first.`);

    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: 'admin',
        discovery: { enabled: false, asLocalhost: true }
    });

    const network = await gateway.getNetwork(CHANNEL_NAME);
    return { gateway, contract: network.getContract(CHAINCODE_NAME) };
}

// ==========================================
// SCREEN 1 & 2: ONBOARDING (THE "WHO")
// ==========================================
app.post('/api/farmer', async (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().min(3).required(),
        mobile: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        village: Joi.string().required(),
        taluka: Joi.string().required(),
        district: Joi.string().required(),
        fpo_name: Joi.string().allow('', null),
        consent: Joi.boolean().required()
    });

    try {
        const { value, error } = schema.validate(req.body);
        if (error) return sendResponse(res, 400, false, null, error.details[0].message);

        const farmerId = `FARMER_${Date.now()}`;
        const mobileHash = Buffer.from(value.mobile).toString('base64');

        // 1. Blockchain Anchor
        const { gateway, contract } = await connectToNetwork('admin');
        await contract.submitTransaction('registerFarmer', farmerId, value.name, mobileHash, value.village, value.fpo_name || 'Individual');
        await gateway.disconnect();

        // 2. SQL Persistence
        await pool.query(
            `INSERT INTO farmers (id, name, mobile, village, taluka, district, fpo_name) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [farmerId, value.name, value.mobile, value.village, value.taluka, value.district, value.fpo_name]
        );

        return sendResponse(res, 201, true, { farmerId });
    } catch (err) { next(err); }
});

// ==========================================
// SCREEN 3: LAND DIGITIZATION (THE "WHERE")
// ==========================================
app.post('/api/plot', async (req, res, next) => {
    const schema = Joi.object({
        farmerId: Joi.string().required(),
        surveyNumber: Joi.string().required(),
        gps: Joi.string().required(), // "lat,lng"
        soilMetrics: Joi.object({
            ph: Joi.number().required(),
            carbon: Joi.number().required(),
            npk: Joi.string().required()
        }).required()
    });

    try {
        const { value, error } = schema.validate(req.body);
        if (error) return sendResponse(res, 400, false, null, error.details[0].message);

        const plotId = `PLOT_${Date.now()}`;
        const { gateway, contract } = await connectToNetwork('admin');
        
        // Blockchain: Register Plot & Soil Data
        await contract.submitTransaction(
            'registerPlot', 
            plotId, 
            value.farmerId, 
            value.surveyNumber, 
            value.gps, 
            JSON.stringify(value.soilMetrics)
        );
        await gateway.disconnect();

        // SQL Persistence
        await pool.query(
            `INSERT INTO plots (id, farmer_id, survey_number, gps, soil_data) VALUES ($1, $2, $3, $4, $5)`,
            [plotId, value.farmerId, value.surveyNumber, value.gps, JSON.stringify(value.soilMetrics)]
        );

        return sendResponse(res, 201, true, { plotId });
    } catch (err) { next(err); }
});

// ==========================================
// SCREEN 4 & 5: HARVEST & MINTING (THE "WHAT/HOW")
// ==========================================
app.post('/api/mint-batch', async (req, res, next) => {
    const schema = Joi.object({
        plotId: Joi.string().required(),
        crop: Joi.string().required(),
        variety: Joi.string().required(),
        quantity: Joi.number().positive().required(),
        practiceLog: Joi.object({
            irrigation: Joi.string().required(),
            pesticideUsed: Joi.boolean().required(),
            lastSprayDate: Joi.string().allow('', null)
        }).required()
    });

    try {
        const { value, error } = schema.validate(req.body);
        if (error) return sendResponse(res, 400, false, null, error.details[0].message);

        const batchId = `BCH-${Math.random().toString(36).substring(7).toUpperCase()}`;
        const { gateway, contract } = await connectToNetwork('admin');

        // Blockchain: Mint Harvest Batch with Practice Log
        await contract.submitTransaction(
            'mintBatch',
            batchId,
            value.plotId,
            value.crop,
            value.variety,
            value.quantity.toString(),
            JSON.stringify(value.practiceLog)
        );
        await gateway.disconnect();

        // SQL Persistence
        await pool.query(
            `INSERT INTO batches (batch_id, plot_id, crop_type, variety, quantity, practice_log) VALUES ($1, $2, $3, $4, $5, $6)`,
            [batchId, value.plotId, value.crop, value.variety, value.quantity, JSON.stringify(value.practiceLog)]
        );

        return sendResponse(res, 201, true, { batchId });
    } catch (err) { next(err); }
});

// ==========================================
// SYSTEM QUERIES
// ==========================================
app.get('/api/farmers', async (req, res, next) => {
    try {
        const result = await pool.query('SELECT * FROM farmers ORDER BY created_at DESC');
        return sendResponse(res, 200, true, result.rows);
    } catch (err) { next(err); }
});

// --- GLOBAL ERROR HANDLER ---
app.use((err, req, res, next) => {
    console.error(`[SYSTEM ERROR]: ${err.stack}`);
    return sendResponse(res, 500, false, null, err.message || "Internal Server Error");
});

app.listen(PORT, () => {
    console.log(`🚀 AgriTrace API Live on http://localhost:${PORT}`);
});