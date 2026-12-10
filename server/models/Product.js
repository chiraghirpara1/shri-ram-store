import mongoose from 'mongoose';

const slugify = (s) =>
  s.toString().toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, unique: true, index: true },
    brand: { type: String, trim: true, default: '' },
    category: { type: String, required: true, default: 'watches', index: true },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    mrp: { type: Number, min: 0, default: 0 },
    stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
    images: { type: [String], default: [] },
    specs: { type: [{ key: String, value: String, _id: false }], default: [] },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.pre('validate', async function () {
  if (this.slug) return;
  const base = slugify(this.name || '') || 'product';
  let slug = base;
  while (await mongoose.models.Product.exists({ slug })) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  this.slug = slug;
});

export default mongoose.model('Product', productSchema);
