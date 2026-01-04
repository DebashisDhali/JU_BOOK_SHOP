import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Calendar, User, Search, FileText } from 'lucide-react';

const SalesHistory = () => {
    const { user } = useContext(AuthContext);
    const { t, i18n } = useTranslation();

    const ln = (number) => {
        if (number === undefined || number === null) return i18n.language.startsWith('bn') ? '০' : '0';
        return new Intl.NumberFormat(i18n.language.startsWith('bn') ? 'bn-BD' : 'en-GB').format(number);
    };

    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchSales = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/sales', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSales(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSales();
    }, [user.token]);

    const filteredSales = sales.filter(sale =>
        sale.book?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.barcode?.includes(searchTerm)
    );

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="space-y-6 animate-in slide-up">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight italic uppercase">{t('history')}</h1>
                    <p className="text-slate-500 text-sm font-medium">{t('complete_transaction_logs')}</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder={t('search_catalog')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-11 pr-4 py-3 bg-white border border-slate-100 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all w-full md:w-72 text-sm"
                    />
                </div>
            </div>

            <div className="bg-white rounded-[28px] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                        <tr>
                            <th className="px-6 py-4">{t('transaction_date')}</th>
                            <th className="px-6 py-4">{t('book_title')}</th>
                            <th className="px-6 py-4">{t('quantity')}</th>
                            <th className="px-6 py-4">{t('total_revenue')}</th>
                            <th className="px-6 py-4">{t('sold_by')}</th>
                            <th className="px-6 py-4 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredSales.map((sale) => (
                            <tr key={sale._id} className="hover:bg-slate-50/50 transition-all group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                                            <Calendar size={14} />
                                        </div>
                                        <p className="font-bold text-slate-900 text-sm">{new Date(sale.createdAt).toLocaleString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div>
                                        <p className="font-black text-slate-900 uppercase tracking-tight text-sm">{sale.book?.title}</p>
                                        <p className="text-[10px] text-slate-400 font-mono">#{sale.barcode}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg font-black text-[10px]">
                                        × {ln(sale.quantity)}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                        <span className="text-slate-400 text-[9px] italic">৳{ln(sale.sellingPrice)}/unit</span>
                                        <span className="text-indigo-600 font-black text-base">৳{ln(sale.totalAmount)}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[8px] font-bold uppercase">
                                            {sale.soldBy?.name?.charAt(0)}
                                        </div>
                                        <span className="font-bold text-slate-700 text-xs italic">{sale.soldBy?.name || 'System'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-tighter">
                                        Verified
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SalesHistory;
