import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
    },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        price: Number,
        qty: Number,
        image: String,
        _id: false,
      },
    ],
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['COD', 'UPI', 'PICKUP'], default: 'COD' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.pre('validate', async function () {
  if (this.orderNumber) return;
  let num;
  do {
    num = 'SR' + Date.now().toString().slice(-7) + Math.floor(10 + Math.random() * 90);
  } while (await mongoose.models.Order.exists({ orderNumber: num }));
  this.orderNumber = num;
});

export default mongoose.model('Order', orderSchema);
