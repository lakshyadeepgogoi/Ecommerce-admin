import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
    HiOutlineArrowLeft,
    HiOutlineLockClosed,
    HiOutlineInformationCircle,
} from 'react-icons/hi';

const ProductFormPage = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { hasPermission, isSales } = useAuth();

    const [formData, setFormData] = useState({
        name: '', description: '', price: '', sku: '', inventory_quantity: '', status: 'active',
    });
    const [originalData, setOriginalData] = useState(null);
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    const fieldPermissions = {
        name: hasPermission('product:update:name'),
        description: hasPermission('product:update:description'),
        price: hasPermission('product:update:price'),
        sku: hasPermission('product:update:sku'),
        inventory_quantity: hasPermission('product:update:inventory_quantity'),
        status: hasPermission('product:update:status'),
    };

    const canEditField = (field) => !isEdit || fieldPermissions[field];

    useEffect(() => {
        if (isEdit) {
            const fetchProduct = async () => {
                try {
                    const res = await productAPI.getById(id);
                    const p = res.data.data;
                    const data = {
                        name: p.name,
                        description: p.description,
                        price: String(p.price),
                        sku: p.sku,
                        inventory_quantity: String(p.inventory_quantity),
                        status: p.status,
                    };
                    setFormData(data);
                    setOriginalData(data);
                } catch (error) {
                    toast.error('Product not found');
                    navigate('/products');
                } finally {
                    setLoading(false);
                }
            };
            fetchProduct();
        }
    }, [id, isEdit, navigate]);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.price || parseFloat(formData.price) < 0) newErrors.price = 'Valid price is required';
        if (!formData.sku.trim()) newErrors.sku = 'SKU is required';
        if (formData.inventory_quantity === '' || parseInt(formData.inventory_quantity) < 0)
            newErrors.inventory_quantity = 'Valid inventory quantity is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSaving(true);

        try {
            if (isEdit) {
                const updatedFields = {};
                Object.keys(formData).forEach((key) => {
                    if (canEditField(key) && formData[key] !== originalData[key]) {
                        updatedFields[key] = key === 'price' || key === 'inventory_quantity'
                            ? Number(formData[key]) : formData[key];
                    }
                });
                if (Object.keys(updatedFields).length === 0) {
                    toast('No changes to save');
                    setSaving(false);
                    return;
                }
                await productAPI.update(id, updatedFields);
                toast.success('Product updated');
            } else {
                const payload = {
                    ...formData,
                    price: parseFloat(formData.price),
                    inventory_quantity: parseInt(formData.inventory_quantity),
                };
                await productAPI.create(payload);
                toast.success('Product created');
            }
            navigate('/products');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
    };

    // Editable fields for Sales
    const editableFields = isSales()
        ? Object.entries(fieldPermissions).filter(([_, v]) => v).map(([k]) => k)
        : [];

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="w-8 h-8 border-3 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>
                <p className="text-sm text-gray-500">Loading product...</p>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <Link to="/products" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
                    <HiOutlineArrowLeft className="text-sm" /> Back
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Product' : 'New Product'}</h1>
                <p className="text-sm text-gray-500 mt-1">{isEdit ? 'Update product information' : 'Add a new product to your catalog'}</p>
            </div>

            {/* Permission notice */}
            {isEdit && isSales() && (
                <div className="flex items-start gap-3 p-4 mb-6 bg-blue-50 border border-blue-200 rounded-xl">
                    <HiOutlineInformationCircle className="text-lg text-blue-500 mt-0.5 shrink-0" />
                    <div>
                        <p className="text-sm font-semibold text-blue-800">Limited Edit Access</p>
                        <p className="text-sm text-blue-600 mt-0.5">
                            As a Sales user, you can only edit: <strong>{editableFields.join(', ')}</strong>. Other fields are read-only.
                        </p>
                    </div>
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
                    {/* Name + SKU */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Product Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                disabled={!canEditField('name')}
                                placeholder="e.g. Wireless Headphones"
                                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm outline-none transition ${errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                                    } focus:ring-2 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed`}
                            />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                                SKU
                                {!canEditField('sku') && <HiOutlineLockClosed className="text-xs text-gray-400" />}
                            </label>
                            <input
                                type="text"
                                value={formData.sku}
                                onChange={(e) => handleChange('sku', e.target.value.toUpperCase())}
                                disabled={!canEditField('sku')}
                                placeholder="e.g. WH-PRO-100"
                                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm outline-none transition font-mono ${errors.sku ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                                    } focus:ring-2 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed`}
                            />
                            {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
                        </div>
                    </div>

                    {/* Price + Inventory */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                                Price ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.price}
                                onChange={(e) => handleChange('price', e.target.value)}
                                disabled={!canEditField('price')}
                                placeholder="0.00"
                                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm outline-none transition ${errors.price ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                                    } focus:ring-2 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed`}
                            />
                            {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                                Inventory Quantity
                                {!canEditField('inventory_quantity') && <HiOutlineLockClosed className="text-xs text-gray-400" />}
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={formData.inventory_quantity}
                                onChange={(e) => handleChange('inventory_quantity', e.target.value)}
                                disabled={!canEditField('inventory_quantity')}
                                placeholder="0"
                                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm outline-none transition ${errors.inventory_quantity ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                                    } focus:ring-2 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed`}
                            />
                            {errors.inventory_quantity && <p className="text-xs text-red-500 mt-1">{errors.inventory_quantity}</p>}
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                            Status
                            {!canEditField('status') && <HiOutlineLockClosed className="text-xs text-gray-400" />}
                        </label>
                        <select
                            value={formData.status}
                            onChange={(e) => handleChange('status', e.target.value)}
                            disabled={!canEditField('status')}
                            className="w-full sm:w-48 px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed transition"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                            Description
                            {!canEditField('description') && <HiOutlineLockClosed className="text-xs text-gray-400" />}
                        </label>
                        <textarea
                            rows={4}
                            value={formData.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            disabled={!canEditField('description')}
                            placeholder="Describe the product..."
                            className={`w-full px-3.5 py-2.5 border rounded-lg text-sm outline-none transition resize-y ${errors.description ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                                } focus:ring-2 focus:border-primary-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed`}
                        />
                        {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex justify-end gap-3 mt-6">
                    <Link
                        to="/products"
                        className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {saving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : isEdit ? 'Save Changes' : 'Create Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductFormPage;
