import { Context, Contract, Info, Transaction, Returns } from 'fabric-contract-api';

@Info({ title: 'AgritechContract', description: 'Universal Crop Traceability Ledger' })
export class AgritechContract extends Contract {

    constructor() {
        super('AgritechContract');
    }

    // SCREEN 1 & 2: ONBOARDING & IDENTITY
    @Transaction()
    public async registerFarmer(ctx: Context, farmerId: string, name: string, mobileHash: string, village: string, fpoId: string): Promise<string> {
        const farmer = {
            docType: 'farmer',
            id: farmerId,
            name,
            mobileHash,
            village,
            fpoId,
            createdAt: ctx.stub.getTxTimestamp()
        };
        await ctx.stub.putState(farmerId, Buffer.from(JSON.stringify(farmer)));
        return JSON.stringify({ success: true, id: farmerId });
    }

    // SCREEN 3: LAND DIGITIZATION (The "Where")
    @Transaction()
    public async registerPlot(ctx: Context, plotId: string, farmerId: string, surveyNumber: string, gps: string, soilMetrics: string): Promise<string> {
        // soilMetrics: JSON string containing {ph, carbon, npk}
        const plot = {
            docType: 'plot',
            id: plotId,
            farmerId,
            surveyNumber,
            gps,
            soilMetrics: JSON.parse(soilMetrics),
            verified: true
        };
        await ctx.stub.putState(plotId, Buffer.from(JSON.stringify(plot)));
        return JSON.stringify({ success: true, id: plotId });
    }

    // SCREEN 4 & 5: HARVEST & PRACTICE LOG (The "What/How/When")
    @Transaction()
    public async mintBatch(ctx: Context, batchId: string, plotId: string, crop: string, variety: string, quantity: string, practiceLog: string): Promise<string> {
        // practiceLog: JSON string containing {irrigation, pesticideUsed, lastSprayDate}
        const batch = {
            docType: 'batch',
            batchId,
            plotId,
            crop,
            variety,
            quantity: parseFloat(quantity),
            practiceLog: JSON.parse(practiceLog),
            status: 'COMMITTED_BY_FARMER',
            timestamp: ctx.stub.getTxTimestamp()
        };
        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));
        return JSON.stringify({ success: true, batchId });
    }

    // PHASE 5: EXPORTER AGGREGATION (Transitioning status)
    @Transaction()
    public async updateBatchStatus(ctx: Context, batchId: string, newStatus: string): Promise<string> {
        const data = await ctx.stub.getState(batchId);
        if (!data || data.length === 0) throw new Error(`Batch ${batchId} does not exist`);
        
        const batch = JSON.parse(data.toString());
        batch.status = newStatus;
        
        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));
        return JSON.stringify({ success: true, batchId, status: newStatus });
    }

    // PHASE 6: PROVENANCE QUERIES
    @Transaction(false)
    public async getBatchHistory(ctx: Context, batchId: string): Promise<string> {
        const resultsIterator = await ctx.stub.getHistoryForKey(batchId);
        const results = [];
        let res = await resultsIterator.next();

        while (!res.done) {
            if (res.value) {
                const record = {
                    txId: res.value.txId,
                    timestamp: res.value.timestamp,
                    data: JSON.parse(Buffer.from(res.value.value).toString('utf8'))
                };
                results.push(record);
            }
            res = await resultsIterator.next();
        }
        await resultsIterator.close();
        return JSON.stringify(results);
    }

    @Transaction(false)
    public async queryAsset(ctx: Context, id: string): Promise<string> {
        const data = await ctx.stub.getState(id);
        if (!data || data.length === 0) throw new Error(`Asset ${id} does not exist`);
        return data.toString();
    }
}