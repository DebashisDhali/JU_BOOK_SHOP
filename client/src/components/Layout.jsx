import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
    LayoutDashboard,
    BookOpen,
    ShoppingCart,
    Wallet,
    FileText,
    LogOut,
    Menu,
    X,
    Barcode,
    User,
    Settings,
    Globe
} from 'lucide-react';

const Layout = ({ children }) => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { t, i18n } = useTranslation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleLanguage = () => {
        const currentLang = i18n.language || 'en';
        const newLang = currentLang.startsWith('bn') ? 'en' : 'bn';
        i18n.changeLanguage(newLang);
    };

    const navItems = [
        { name: t('dashboard'), path: '/', icon: LayoutDashboard },
        { name: t('inventory'), path: '/inventory', icon: BookOpen },
        { name: t('pos'), path: '/pos', icon: ShoppingCart },
        { name: t('history'), path: '/history', icon: FileText },
        { name: t('expenses'), path: '/expenses', icon: Wallet },
        { name: t('stickers'), path: '/stickers', icon: Barcode },
    ];

    const filteredNavItems = navItems;

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-72 glass-dark text-white shadow-2xl z-20 m-4 rounded-[32px] overflow-hidden">
                <div className="p-8 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-3 rounded-2xl shadow-lg shadow-indigo-500/30">
                            <BookOpen size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white leading-none">JU BOOK SHOP</h1>
                            <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] mt-2">v.2.0 PRO</p>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4">
                    <button
                        onClick={toggleLanguage}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl transition-all group active:scale-95"
                    >
                        <Globe size={18} className="text-indigo-400 group-hover:rotate-180 transition-transform duration-500" />
                        <span className="font-black text-[10px] uppercase tracking-widest leading-none">
                            {i18n.language?.startsWith('bn') ? 'English Version' : 'বাংলা সংস্করণ'}
                        </span>
                    </button>
                </div>

                <nav className="flex-1 px-6 py-4 space-y-3 overflow-y-auto">
                    {filteredNavItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${isActive
                                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 translate-x-1'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-white hover:translate-x-1'
                                    }`}
                            >
                                <item.icon size={20} className={isActive ? 'text-white' : 'group-hover:text-indigo-400'} />
                                <span className="font-semibold tracking-wide tracking-tight">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-white/5 bg-white/5 backdrop-blur-md">
                    <div className="flex items-center gap-4 px-4 py-4 rounded-3xl bg-white/5 border border-white/5 mb-4 group cursor-pointer hover:bg-white/10 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center font-black text-xl shadow-inner shadow-white/20">
                            {user?.name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-black truncate tracking-tight">{user?.name}</p>
                            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest tracking-tighter italic">{t('store_owner')}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-4 px-6 py-4 w-full text-slate-400 hover:bg-rose-500 text-white rounded-2xl transition-all group shadow-sm hover:shadow-rose-500/30"
                    >
                        <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
                        <span className="font-bold">{t('sign_out')}</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Header Mobile */}
                <header className="md:hidden flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl">
                            <BookOpen size={20} className="text-white" />
                        </div>
                        <span className="font-black text-slate-900 tracking-tighter text-lg uppercase">JU BOOK SHOP</span>
                    </div>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 bg-slate-100 rounded-xl text-slate-600 active:scale-95 transition-all"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-12 scroll-smooth bg-slate-50/50">
                    {children}
                </main>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 glass-dark flex flex-col md:hidden animate-in">
                    <div className="p-8 flex justify-between items-center border-b border-white/5">
                        <div className="flex items-center gap-3">
                            <BookOpen size={28} className="text-indigo-500" />
                            <span className="text-white font-black text-2xl tracking-tighter">JU BOOK SHOP</span>
                        </div>
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="bg-white/10 p-3 rounded-2xl text-white"
                        >
                            <X size={28} />
                        </button>
                    </div>
                    <nav className="flex-1 p-8 space-y-4">
                        {filteredNavItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center gap-6 text-2xl font-black rounded-3xl p-6 transition-all ${location.pathname === item.path
                                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40'
                                    : 'text-slate-400 bg-white/5'
                                    }`}
                            >
                                <item.icon size={28} />
                                {item.name}
                            </Link>
                        ))}
                    </nav>
                    <div className="p-8">
                        <button
                            onClick={handleLogout}
                            className="flex items-center justify-center gap-4 text-xl font-black text-white bg-rose-600 p-6 rounded-[32px] w-full shadow-2xl shadow-rose-600/30"
                        >
                            <LogOut size={28} />
                            {t('sign_out')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
