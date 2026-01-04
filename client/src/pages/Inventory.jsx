import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    X,
    Filter,
    ArrowUpDown,
    Download,
    Eye
} from 'lucide-react';

const Inventory = () => {
    const { user } = useContext(AuthContext);
    const { t, i18n } = useTranslation();

    const ln = (number) => {
        if (number === undefined || number === null) return i18n.language.startsWith('bn') ? '০' : '0';
        return new Intl.NumberFormat(i18n.language.startsWith('bn') ? 'bn-BD' : 'en-GB').format(number);
    };

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '', author: '', publisher: '', category: '',
        buyingPrice: '', sellingPrice: '', minSellingPrice: '',
        maxSellingPrice: '', currentStock: '', supplier: '', description: ''
    });
    const [editingId, setEditingId] = useState(null);

    const fetchBooks = async () => {
        try {
            const { data } = await axios.get(`http://localhost:5000/api/books${searchTerm ? `?keyword=${searchTerm}` : ''}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setBooks(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, [searchTerm]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            if (editingId) {
                await axios.put(`http://localhost:5000/api/books/${editingId}`, formData, config);
            } else {
                await axios.post('http://localhost:5000/api/books', formData, config);
            }
            setIsModalOpen(false);
            setEditingId(null);
            setFormData({
                title: '', author: '', publisher: '', category: '',
                buyingPrice: '', sellingPrice: '', minSellingPrice: '',
                maxSellingPrice: '', currentStock: '', supplier: '', description: ''
            });
            fetchBooks();
        } catch (err) {
            alert(err.response?.data?.message || 'Operation failed');
        }
    };

    const deleteBook = async (id) => {
        if (window.confirm('Delete this book permanently?')) {
            try {
                await axios.delete(`http://localhost:5000/api/books/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                fetchBooks();
            } catch (err) {
                alert('Failed to delete');
            }
        }
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight italic uppercase">{t('search_catalog')}</h1>
                    <p className="text-slate-500 text-sm font-medium">{t('inventory')}: {ln(books.length)} {t('active_titles')}</p>
                </div>
                <button
                    onClick={() => { setIsModalOpen(true); setEditingId(null); }}
                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-md italic"
                >
                    <Plus size={16} />
                    {t('add_book')}
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder={t('search_catalog')}
                        className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-transparent border focus:border-indigo-500 rounded-xl transition-all outline-none text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs uppercase hover:bg-slate-200 transition-all">
                    <Filter size={14} />
                    {t('filter')}
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Metadata / {t('book_title')}</th>
                                <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">{t('current_stock')}</th>
                                <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('selling_price')}</th>
                                <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {books.map((book) => (
                                <tr key={book._id} className="hover:bg-slate-50/50 transition-all group">
                                    <td className="px-5 py-3">
                                        <div className="flex flex-col">
                                            <p className="font-black text-slate-900 text-sm leading-tight uppercase tracking-tight">{book.title}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-slate-400 text-[10px] font-bold italic">{book.author}</span>
                                                <span className="text-slate-300">•</span>
                                                <code className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">#{book.barcode}</code>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-center">
                                        <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${book.currentStock < 5 ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                            }`}>
                                            {ln(book.currentStock)} {t('units')}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex flex-col">
                                            <span className="text-indigo-600 font-black text-base italic">৳{ln(book.sellingPrice)}</span>
                                            <span className="text-slate-400 text-[9px] font-bold uppercase tracking-widest">{t('buying_price')}: ৳{ln(book.buyingPrice)}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                            <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setFormData(book);
                                                    setEditingId(book._id);
                                                    setIsModalOpen(true);
                                                }}
                                                className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => deleteBook(book._id)}
                                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-slate-900">{editingId ? t('edit_book') : t('add_book')}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6">
                            <div className="col-span-2 space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('book_title')}</label>
                                <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('author')}</label>
                                <input type="text" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('category')}</label>
                                <input type="text" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('buying_price')}</label>
                                <input type="number" value={formData.buyingPrice} onChange={e => setFormData({ ...formData, buyingPrice: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('selling_price')}</label>
                                <input type="number" value={formData.sellingPrice} onChange={e => setFormData({ ...formData, sellingPrice: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('current_stock')}</label>
                                <input type="number" value={formData.currentStock} onChange={e => setFormData({ ...formData, currentStock: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Min Selling Price</label>
                                <input type="number" value={formData.minSellingPrice} onChange={e => setFormData({ ...formData, minSellingPrice: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Max Selling Price</label>
                                <input type="number" value={formData.maxSellingPrice} onChange={e => setFormData({ ...formData, maxSellingPrice: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('publisher')}</label>
                                <input type="text" value={formData.publisher} onChange={e => setFormData({ ...formData, publisher: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('supplier')}</label>
                                <input type="text" value={formData.supplier} onChange={e => setFormData({ ...formData, supplier: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 transition-all outline-none" required />
                            </div>
                            <div className="col-span-2 pt-4">
                                <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
                                    {editingId ? t('edit_book') : t('add_book')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
