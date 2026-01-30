"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgritechContract = void 0;
const fabric_contract_api_1 = require("fabric-contract-api");
let AgritechContract = class AgritechContract extends fabric_contract_api_1.Contract {
    constructor() {
        super('AgritechContract');
    }
    // SCREEN 1 & 2: ONBOARDING & IDENTITY
    async registerFarmer(ctx, farmerId, name, mobileHash, village, fpoId) {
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
    async registerPlot(ctx, plotId, farmerId, surveyNumber, gps, soilMetrics) {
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
    async mintBatch(ctx, batchId, plotId, crop, variety, quantity, practiceLog) {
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
    async updateBatchStatus(ctx, batchId, newStatus) {
        const data = await ctx.stub.getState(batchId);
        if (!data || data.length === 0)
            throw new Error(`Batch ${batchId} does not exist`);
        const batch = JSON.parse(data.toString());
        batch.status = newStatus;
        await ctx.stub.putState(batchId, Buffer.from(JSON.stringify(batch)));
        return JSON.stringify({ success: true, batchId, status: newStatus });
    }
    // PHASE 6: PROVENANCE QUERIES
    async getBatchHistory(ctx, batchId) {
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
    async queryAsset(ctx, id) {
        const data = await ctx.stub.getState(id);
        if (!data || data.length === 0)
            throw new Error(`Asset ${id} does not exist`);
        return data.toString();
    }
};
exports.AgritechContract = AgritechContract;
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "registerFarmer", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "registerPlot", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "mintBatch", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "updateBatchStatus", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(false),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "getBatchHistory", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(false),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String]),
    __metadata("design:returntype", Promise)
], AgritechContract.prototype, "queryAsset", null);
exports.AgritechContract = AgritechContract = __decorate([
    (0, fabric_contract_api_1.Info)({ title: 'AgritechContract', description: 'Universal Crop Traceability Ledger' }),
    __metadata("design:paramtypes", [])
], AgritechContract);
//# sourceMappingURL=AgritechContract.js.map