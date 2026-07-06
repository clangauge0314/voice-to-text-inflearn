import mongoose from 'mongoose'
import { CREDIT_PACK_IDS } from '../constants/creditPacks.js'

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    paymentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    packId: {
      type: String,
      enum: CREDIT_PACK_IDS,
      required: true,
    },
    creditAudioSeconds: { type: Number, min: 0, default: 0 },
    creditAiNotes: { type: Number, min: 0, default: 0 },
    orderName: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'KRW', trim: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled'],
      default: 'pending',
    },
    paymentType: {
      type: String,
      enum: ['credit_pack'],
      default: 'credit_pack',
    },
    portoneStatus: { type: String, trim: true },
    paidAt: { type: Date },
  },
  { timestamps: true },
)

export default mongoose.model('Payment', paymentSchema)
