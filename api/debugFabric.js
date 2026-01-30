const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
    try {
        // 1. Load the connection profile
        const ccpPath = path.resolve(__dirname, '..', 'fabric-samples', 'test-network', 'organizations', 'peerOrganizations', 'org1.example.com', 'connection-org1.json');
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        // 2. Load the Wallet
        const walletPath = path.join(process.cwd(), 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        console.log(`📂 Wallet path: ${walletPath}`);

        const identity = await wallet.get('appUser');
        if (!identity) {
            console.log('❌ Identity "appUser" not found. Run registerUser.js first');
            return;
        }

        // 3. Connect to the Gateway
        const gateway = new Gateway();
        await gateway.connect(ccp, {
            wallet,
            identity: 'appUser',
            discovery: { enabled: true, asLocalhost: true } // <--- THIS IS THE KEY FIX
        });

        // 4. Get the Network and Contract
        const network = await gateway.getNetwork('agrichannel');
        const contract = network.getContract('agritech');

        console.log('⚡ Connected to Gateway. Submitting Transaction...');

        // 5. Submit Transaction
        // We use a random ID so we don't get "Already Exists" errors
        const randID = 'FARMER_' + Math.floor(Math.random() * 10000);
        await contract.submitTransaction('registerFarmer', randID, '9999999999', 'Debug Village');
        
        console.log('✅ Transaction Submitted Successfully!');
        
        // 6. Disconnect
        await gateway.disconnect();

    } catch (error) {
        console.error(`❌ FAILED: ${error}`);
        if (error.stack) console.error(error.stack);
    }
}

main();
