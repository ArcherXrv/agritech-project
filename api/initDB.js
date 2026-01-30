const { Client } = require('pg');

const client = new Client({
    user: 'archer',
    host: '127.0.0.1',
    database: 'agritech_db',
    password: 'password123',
    port: 5432,
});

async function init() {
    try {
        await client.connect();
        console.log('✅ Connected to Database "agritech_db"');

        console.log('⏳ Rebuilding Tables for Multi-Crop Traceability...');
        
        await client.query(`
            -- Cleanup in reverse order of dependency
            DROP TABLE IF EXISTS batches CASCADE;
            DROP TABLE IF EXISTS plots CASCADE;
            DROP TABLE IF EXISTS farmers CASCADE;

            -- 1. Identity Table (Who)
            CREATE TABLE farmers (
                id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                mobile VARCHAR(20) NOT NULL,
                village VARCHAR(100),
                taluka VARCHAR(100),
                district VARCHAR(100),
                fpo_name VARCHAR(255),
                blockchain_tx_id VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- 2. Land Table (Where) - CRITICAL FOR PHASE 2
            CREATE TABLE plots (
                id VARCHAR(50) PRIMARY KEY,
                farmer_id VARCHAR(50) REFERENCES farmers(id) ON DELETE CASCADE,
                survey_number VARCHAR(100) NOT NULL,
                gps VARCHAR(100), -- "lat,lng"
                soil_data JSONB,   -- Stores {ph, carbon, npk}
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- 3. Batch Table (What/How) - UPGRADED FOR ADAPTIVE LOGS
            CREATE TABLE batches (
                batch_id VARCHAR(50) PRIMARY KEY,
                plot_id VARCHAR(50) REFERENCES plots(id) ON DELETE CASCADE,
                crop_type VARCHAR(50) NOT NULL,
                variety VARCHAR(100),
                quantity DECIMAL(12, 4) NOT NULL, -- Use Decimal for precision quintals
                practice_log JSONB, -- Stores {irrigation, pesticideUsed, lastSprayDate}
                status VARCHAR(50) DEFAULT 'COMMITTED_BY_FARMER',
                blockchain_tx_id VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Production Schema Deployed Successfully!');
        await client.end();
    } catch (err) {
        console.error('❌ Schema Deployment Failed:', err.message);
        process.exit(1);
    }
}

init();