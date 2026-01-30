const { Wallets } = require('fabric-network');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');

async function main() {
    const ccpPath = path.resolve(__dirname, 'config', 'connection-org1.json');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    const caURL = ccp.certificateAuthorities['ca.org1.example.com'].url;
    const ca = new FabricCAServices(caURL);
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const adminIdentity = await wallet.get('admin');
    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, 'admin');

    // Register and Enroll appUser2
    const secret = await ca.register({ affiliation: '', enrollmentID: 'appUser2', role: 'client' }, adminUser);
    const enrollment = await ca.enroll({ enrollmentID: 'appUser2', enrollmentSecret: secret });

    const x509Identity = {
        credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
        mspId: 'Org1MSP',
        type: 'X.509',
    };
    await wallet.put('appUser2', x509Identity);
    console.log('Successfully registered "appUser2"');
}
main().catch(err => console.error(err));
