/* asset.ts */

/**
 * A. Farmer Identity (Who)
 * Goal: Accountability without exposing PII (Personally Identifiable Information).
 */
export interface Farmer {
    docType: string;
    id: string;               // Unique Farmer UUID (System generated)
    mobileHash: string;       // Checkpoint: SHA-256(Mobile + Village)
    fpoName?: string;         // Optional: For community trust
}

/**
 * B. Plot Identity (Where)
 * Goal: Origin Authenticity.
 */
export interface Plot {
    docType: string;
    plotId: string;
    farmerId: string;         // Linkage to Farmer
    gpsHash: string;          // Checkpoint: SHA-256(Lat + Long + Gat Number)
    areaAcre: number;
}

/**
 * D, E, F. Harvest Batch (What, How, When)
 * Goal: The source for the QR Code scanner.
 */
export interface Batch {
    docType: string;
    batchId: string;          // Unique ID inside the QR Code
    farmerId: string;
    plotId: string;
    cropType: string;         // Universal (Jowar, Mango, etc.)
    qualityHash: string;      // Checkpoint: SHA-256(NPK + Moisture + Date)
    soilHealthScore: number;  // 0-100 (MLOps or Admin driven)
    buyerId?: string;         // G. Chain of Custody link
}