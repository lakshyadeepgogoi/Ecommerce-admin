import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    sku: string;
    inventory_quantity: number;
    status: 'active' | 'inactive';
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            minlength: [2, 'Product name must be at least 2 characters'],
            maxlength: [200, 'Product name must be at most 200 characters'],
        },
        description: {
            type: String,
            required: [true, 'Product description is required'],
            trim: true,
            maxlength: [2000, 'Description must be at most 2000 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        sku: {
            type: String,
            required: [true, 'SKU is required'],
            unique: true,
            trim: true,
            uppercase: true,
        },
        inventory_quantity: {
            type: Number,
            required: [true, 'Inventory quantity is required'],
            min: [0, 'Inventory quantity cannot be negative'],
            default: 0,
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Exclude soft-deleted products by default
ProductSchema.pre('find', function () {
    this.where({ deletedAt: null });
});

ProductSchema.pre('findOne', function () {
    this.where({ deletedAt: null });
});

ProductSchema.pre('countDocuments', function () {
    this.where({ deletedAt: null });
});

// Virtual for id
ProductSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

ProductSchema.set('toJSON', {
    virtuals: true,
    transform: (_doc, ret) => {
        const { __v, ...rest } = ret;
        return rest;
    },
});

export default mongoose.model<IProduct>('Product', ProductSchema);
