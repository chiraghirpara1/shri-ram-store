import mongoose from 'mongoose';

// Product photos are stored in MongoDB so they survive server restarts / redeploys
// (hosting disks like Render's are temporary).
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Image', imageSchema);
