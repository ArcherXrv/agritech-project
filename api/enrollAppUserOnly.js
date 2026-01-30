const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
    const ccpPath = path.resolve(__dirname, 'config', 'connection-org1.json');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
    const ca = new FabricCAServices(caInfo.url, { trustedRoots: caInfo.tlsCACerts.pem, verify: false }, caInfo.caName);
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // Enroll the user with the default password 'userpw'
    const enrollment = await ca.enroll({ enrollmentID: 'appUser', enrollmentSecret: 'userpw' });
    const x509Identity = {
        credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
        mspId: 'Org1MSP',
        type: 'X.509',
    };
    await wallet.put('appUser', x509Identity);
    console.log('Successfully enrolled "appUser" and imported it into the wallet');
}
main().catch((err) => console.error(err));
