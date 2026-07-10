import { Schema, model, Document, Types } from "mongoose";

export interface ISkippedRow {
  rowNumber: number;
  rawData: Record<string, unknown>;
  reason: string;
}

export interface IImport extends Document {
  userId: Types.ObjectId;
  fileName: string;
  totalRows: number;
  successCount: number;
  failedCount: number;
  averageConfidence: number;
  skippedRows: ISkippedRow[];
  status: "processing" | "completed" | "failed";
  createdAt: Date;
}

const importSchema = new Schema<IImport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true },
    totalRows: { type: Number, default: 0 },
    successCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    averageConfidence: { type: Number, default: 0 },
    skippedRows: [
      {
        rowNumber: Number,
        rawData: Schema.Types.Mixed,
        reason: String,
      },
    ],
    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

importSchema.index({ userId: 1, createdAt: -1 });

export const Import = model<IImport>("Import", importSchema);
