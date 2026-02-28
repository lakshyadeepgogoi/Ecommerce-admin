import mongoose, { Schema, Document } from 'mongoose';

export interface IRole extends Document {
    name: string;
    description: string;
    permissions: string[];
    createdAt: Date;
    updatedAt: Date;
}

const RoleSchema = new Schema<IRole>(
    {
        name: {
            type: String,
            required: [true, 'Role name is required'],
            unique: true,
            trim: true,
            lowercase: true,
            enum: ['admin', 'sales'],
        },
        description: {
            type: String,
            required: [true, 'Role description is required'],
            trim: true,
        },
        permissions: [
            {
                type: String,
                required: true,
            },
        ],
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IRole>('Role', RoleSchema);
