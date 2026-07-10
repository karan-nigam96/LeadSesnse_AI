import { Schema, model, Document, Types } from "mongoose";
import { CRM_STATUS, DATA_SOURCES } from "../utils/constants";

export interface ILead extends Document {
  userId: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  company: string;
  city: string;
  state: string;
  country: string;
  leadOwner: string;
  status: (typeof CRM_STATUS)[number] | "";
  source: (typeof DATA_SOURCES)[number] | "";
  notes: string;
  possessionTime: string;
  description: string;
  aiConfidence: number;
  rawData: Record<string, unknown>;
  importId?: Types.ObjectId;
  createdAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, default: "" },
    email: { type: String, default: "", index: true },
    phone: { type: String, default: "" },
    countryCode: { type: String, default: "" },
    company: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    country: { type: String, default: "" },
    leadOwner: { type: String, default: "" },
    status: { type: String, enum: [...CRM_STATUS, ""], default: "" },
    source: { type: String, enum: [...DATA_SOURCES, ""], default: "" },
    notes: { type: String, default: "" },
    possessionTime: { type: String, default: "" },
    description: { type: String, default: "" },
    aiConfidence: { type: Number, default: 0, min: 0, max: 100 },
    rawData: { type: Schema.Types.Mixed, default: {} },
    importId: { type: Schema.Types.ObjectId, ref: "Import" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

leadSchema.index({ userId: 1, createdAt: -1 });
leadSchema.index({ userId: 1, email: 1 });

export const Lead = model<ILead>("Lead", leadSchema);
