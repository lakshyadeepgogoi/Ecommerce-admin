import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiOutlineShoppingBag,
    HiOutlineLogout,
    HiOutlineViewGrid,
    HiOutlineShieldCheck,
    HiOutlineUser,
} from 'react-icons/hi';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Brand */}
                    <Link to="/products" className="flex items-center gap-2">
                        <HiOutlineShoppingBag className="text-2xl text-primary-600" />
                        <span className="text-lg font-bold text-gray-900">AdminPanel</span>
                    </Link>

                    {/* Nav Links */}
                    <div className="flex items-center gap-1">
                        <Link
                            to="/products"
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/products')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`}
                        >
                            <HiOutlineViewGrid className="text-lg" />
                            <span>Products</span>
                        </Link>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center">
                                <HiOutlineUser className="text-sm" />
                            </div>
                            <div className="hidden sm:flex flex-col">
                                <span className="text-sm font-semibold text-gray-900 leading-tight">{user?.name}</span>
                                <span className={`text-xs font-medium flex items-center gap-1 ${isAdmin() ? 'text-primary-600' : 'text-emerald-600'
                                    }`}>
                                    {isAdmin() && <HiOutlineShieldCheck className="text-xs" />}
                                    {user?.role?.toUpperCase()}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Logout"
                        >
                            <HiOutlineLogout className="text-lg" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
