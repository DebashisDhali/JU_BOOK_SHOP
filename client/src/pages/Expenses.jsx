import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
    Wallet,
    Plus,
    Calendar,
    Tag,
    ArrowUpRight,
    TrendingDown,
    Search
} from 'lucide-react';

const Expenses = () => {
    const { user } = useContext(AuthContext);
    const { t, i18n } = useTranslation();

    const ln = (number) => {
        if (number === undefined || number === null) return i18n.language.startsWith('bn') ? '০' : '0';
        return new Intl.NumberFormat(i18n.language.startsWith('bn') ? 'bn-BD' : 'en-GB').format(number);
    };

    const [expenses, setExpenses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ title: '', amount: '', category: 'General', description: '' });

    const fetchExpenses = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/expenses', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setExpenses(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/expenses', formData, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setIsModalOpen(false);
            setFormData({ title: '', amount: '', category: 'General', description: '' });
            fetchExpenses();
        } catch (err) {
            alert('Failed to record expense');
        }
    };

    const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('expenses')}</h1>
                    <p className="text-slate-500">{t('total_expenditure')}</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-rose-600 text-white px-8 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-200"
                >
                    <Plus size={20} />
                    {t('log_expense')}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Stats Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                        <Wallet className="text-rose-500 mb-6" size={40} />
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">{t('total_expenditure')}</p>
                        <h2 className="text-5xl font-black mt-2 tracking-tighter italic">৳{ln(totalExpenses)}</h2>
                        <div className="mt-8 flex items-center gap-2 text-rose-400 font-bold">
                            <TrendingDown size={20} />
                            <span>{t('expenditure_trend')}</span>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-4">{t('quick_stats')}</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                                <span className="text-slate-500 text-sm font-bold uppercase tracking-widest">{t('logs')}</span>
                                <span className="font-black text-slate-900">{ln(expenses.length)} {t('entries')}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                                <span className="text-slate-500 text-sm font-bold uppercase tracking-widest">{t('avg_cost')}</span>
                                <span className="font-black text-slate-900">৳{ln(Math.round(totalExpenses / (expenses.length || 1)))}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* List */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{t('recent_logs')}</h3>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {expenses.length === 0 ? (
                                <div className="p-20 text-center text-slate-300">
                                    <p className="font-black italic uppercase">{t('no_logs')}</p>
                                </div>
                            ) : (
                                expenses.map((exp) => (
                                    <div key={exp._id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all group">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center font-black">
                                                <Tag size={24} />
                                            </div>
                                            <div>
                                                <p className="text-lg font-black text-slate-900 tracking-tight uppercase">{exp.title}</p>
                                                <div className="flex items-center gap-3 mt-1 text-slate-400 text-xs font-bold font-mono">
                                                    <span className="bg-slate-100 px-2 py-0.5 rounded-lg text-slate-500 uppercase">{exp.category}</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 font-sans"><Calendar size={12} /> {new Date(exp.date).toLocaleDateString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right flex items-center gap-4">
                                            <span className="text-2xl font-black text-slate-900 italic tracking-tighter">৳{ln(exp.amount)}</span>
                                            <ArrowUpRight className="text-slate-200 group-hover:text-rose-400 transition-all" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden p-8 animate-in zoom-in-95 duration-300">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-8 italic">{t('log_expense')}</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t('expense_title')}</label>
                                <input type="text" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-rose-500 transition-all outline-none" placeholder="e.g., Shop Rent January" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t('amount')}</label>
                                <input type="number" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-rose-500 transition-all outline-none" placeholder="0.00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t('category')}</label>
                                <select className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-rose-500 transition-all outline-none appearance-none" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    <option>General</option>
                                    <option>Rent</option>
                                    <option>Utilities</option>
                                    <option>Salary</option>
                                    <option>Inventory Supply</option>
                                </select>
                            </div>
                            <button className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl mt-4">{t('log_expense')}</button>
                            <button type="button" onClick={() => setIsModalOpen(false)} className="w-full text-slate-400 font-bold text-sm uppercase tracking-widest mt-2 hover:text-slate-600">{t('cancel')}</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Expenses;
