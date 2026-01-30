const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // Common locations for fabric-samples
    const testNetworkPaths = [
        path.resolve(__dirname, '../fabric-samples/test-network'),
        path.resolve('/home/archerxrv/fabric-samples/test-network'),
        path.resolve(__dirname, '../../fabric-samples/test-network')
    ];

    let foundPath = "";
    for (const p of testNetworkPaths) {
        if (fs.existsSync(p)) {
            foundPath = p;
            break;
        }
    }

    if (!foundPath) {
        console.error("❌ ERROR: Could not find 'test-network' folder. Please check where fabric-samples is installed.");
        process.exit(1);
    }

    console.log(`--- Found test-network at: ${foundPath} ---`);

    const org1MspPath = path.join(foundPath, 'organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp');
    
    try {
        const cert = fs.readFileSync(path.join(org1MspPath, 'signcerts/cert.pem')).toString();
        const keystorePath = path.join(org1MspPath, 'keystore');
        const keyFile = fs.readdirSync(keystorePath)[0];
        const key = fs.readFileSync(path.join(keystorePath, keyFile)).toString();

        const identity = {
            credentials: { certificate: cert, privateKey: key },
            mspId: 'Org1MSP',
            type: 'X.509',
        };

        await wallet.put('admin', identity);
        console.log('--- ✅ Official Org1 Admin imported successfully ---');
    } catch (err) {
        console.error("❌ Error reading MSP files:", err.message);
    }
}
main();