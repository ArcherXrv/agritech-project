const { Pool } = require('pg');

const pool = new Pool({
    user: 'archer',
    host: '127.0.0.1', // Standard for WSL-to-Docker mapping
    database: 'agritech_db',
    password: 'password123',
    port: 5432,
    // Connection timeout for quicker failure visibility
    connectionTimeoutMillis: 5000, 
    idleTimeoutMillis: 30000
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool: pool // Exporting the pool itself in case you need it for manual closing
};