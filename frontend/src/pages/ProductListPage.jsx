import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
    HiOutlinePlus,
    HiOutlinePencil,
    HiOutlineTrash,
    HiOutlineSearch,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlineRefresh,
    HiOutlineCube,
    HiOutlineArchive,
} from 'react-icons/hi';

const ProductListPage = () => {
    const { hasPermission } = useAuth();
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
    const [deleteModal, setDeleteModal] = useState({ show: false, product: null });

    const page = parseInt(searchParams.get('page') || '1', 10);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: 10 };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const res = await productAPI.getAll(params);
            setProducts(res.data.data.products);
            setPagination(res.data.data.pagination);
        } catch {
            toast.error('Failed to fetch products');
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams(searchParams);
        if (search) params.set('search', search); else params.delete('search');
        params.set('page', '1');
        setSearchParams(params);
    };

    const handleStatusFilter = (status) => {
        const params = new URLSearchParams(searchParams);
        if (status) params.set('status', status); else params.delete('status');
        params.set('page', '1');
        setSearchParams(params);
        setStatusFilter(status);
    };

    const handlePageChange = (newPage) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', String(newPage));
        setSearchParams(params);
    };

    const handleDelete = async () => {
        if (!deleteModal.product) return;
        try {
            await productAPI.delete(deleteModal.product._id);
            toast.success('Product deleted successfully');
            setDeleteModal({ show: false, product: null });
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete product');
        }
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
        setSearchParams({});
    };

    const canCreate = hasPermission('product:create');
    const canDelete = hasPermission('product:delete');

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <HiOutlineCube className="text-primary-600" />
                        Products
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage your product inventory
                        {pagination.total !== undefined && (
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                                {pagination.total} items
                            </span>
                        )}
                    </p>
                </div>
                {canCreate && (
                    <Link
                        to="/products/new"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition"
                    >
                        <HiOutlinePlus className="text-lg" />
                        Add Product
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
                    <div className="relative flex-1">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, SKU..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                        />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-sm font-medium text-gray-700 rounded-lg transition">
                        Search
                    </button>
                </form>

                <div className="flex items-center gap-2">
                    <select
                        value={statusFilter}
                        onChange={(e) => handleStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    {(search || statusFilter) && (
                        <button
                            onClick={clearFilters}
                            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                        >
                            <HiOutlineRefresh /> Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <div className="w-8 h-8 border-3 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>
                    <p className="text-sm text-gray-500">Loading products...</p>
                </div>
            ) : products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
                    <HiOutlineArchive className="text-5xl text-gray-300 mb-3" />
                    <h3 className="text-lg font-semibold text-gray-900">No products found</h3>
                    <p className="text-sm text-gray-500 mt-1 mb-4">
                        {search || statusFilter ? 'Try adjusting your filters' : 'Add your first product to get started'}
                    </p>
                    {canCreate && !search && !statusFilter && (
                        <Link
                            to="/products/new"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition"
                        >
                            <HiOutlinePlus /> Add Product
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    {/* Table */}
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-175">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">SKU</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Inventory</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {products.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-5 py-4 max-w-xs">
                                                <div className="font-medium text-gray-900 text-sm">{product.name}</div>
                                                <div className="text-xs text-gray-500 mt-0.5 truncate">
                                                    {product.description?.substring(0, 60)}{product.description?.length > 60 ? '...' : ''}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-mono text-gray-600">
                                                    {product.sku}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="text-sm font-semibold text-gray-900">${product.price.toFixed(2)}</span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`text-sm font-medium ${product.inventory_quantity === 0 ? 'text-red-600' :
                                                        product.inventory_quantity < 20 ? 'text-amber-600' : 'text-gray-900'
                                                    }`}>
                                                    {product.inventory_quantity}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${product.status === 'active'
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-red-50 text-red-700'
                                                    }`}>
                                                    {product.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5">
                                                    <Link
                                                        to={`/products/${product._id}/edit`}
                                                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition"
                                                        title="Edit"
                                                    >
                                                        <HiOutlinePencil />
                                                    </Link>
                                                    {canDelete && (
                                                        <button
                                                            onClick={() => setDeleteModal({ show: true, product })}
                                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                                            title="Delete"
                                                        >
                                                            <HiOutlineTrash />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-6">
                            <button
                                disabled={page <= 1}
                                onClick={() => handlePageChange(page - 1)}
                                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                <HiOutlineChevronLeft /> Prev
                            </button>
                            <div className="flex gap-1">
                                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => handlePageChange(p)}
                                        className={`w-9 h-9 flex items-center justify-center text-sm font-medium rounded-lg transition ${p === page
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                            <button
                                disabled={page >= pagination.pages}
                                onClick={() => handlePageChange(page + 1)}
                                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                Next <HiOutlineChevronRight />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Delete Modal */}
            {deleteModal.show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setDeleteModal({ show: false, product: null })}>
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-900">Delete Product</h3>
                            <p className="text-sm text-gray-500 mt-2">
                                Are you sure you want to delete <strong className="text-gray-700">{deleteModal.product?.name}</strong>?
                            </p>
                            <p className="text-xs text-red-500 mt-1">This action cannot be undone.</p>
                        </div>
                        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
                            <button
                                onClick={() => setDeleteModal({ show: false, product: null })}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
                            >
                                <HiOutlineTrash /> Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductListPage;
