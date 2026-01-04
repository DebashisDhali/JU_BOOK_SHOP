import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useReactToPrint } from 'react-to-print';
import { useTranslation } from 'react-i18next';
import {
    TrendingUp,
    Layers,
    ShoppingCart,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownRight,
    DollarSign,
    BookOpen,
    FileText
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    Cell
} from 'recharts';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const { t, i18n } = useTranslation();

    // Helper to localize numbers
    const ln = (number) => {
        if (number === undefined || number === null) return i18n.language.startsWith('bn') ? '০' : '0';
        return new Intl.NumberFormat(i18n.language.startsWith('bn') ? 'bn-BD' : 'en-GB').format(number);
    };

    const [stats, setStats] = useState(null);
    const [trend, setTrend] = useState([]);
    const [topBooks, setTopBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('daily');
    const [reportData, setReportData] = useState(null);
    const reportRef = useRef(null);

    const handlePrint = useReactToPrint({
        contentRef: reportRef,
    });

    const fetchData = async (currentPeriod) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const [statsRes, trendRes, topBooksRes] = await Promise.all([
                axios.get('http://localhost:5000/api/analytics/stats', config),
                axios.get(`http://localhost:5000/api/analytics/trend?period=${currentPeriod}`, config),
                axios.get('http://localhost:5000/api/analytics/top-books', config)
            ]);
            setStats(statsRes.data);
            setTrend(trendRes.data);
            setTopBooks(topBooksRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(period);
    }, [user, period]);

    const [reportLoading, setReportLoading] = useState(false);

    const prepareAndPrintReport = async () => {
        try {
            setReportLoading(true);
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const [salesRes, expRes] = await Promise.all([
                axios.get('http://localhost:5000/api/sales', config),
                axios.get('http://localhost:5000/api/expenses', config)
            ]);
            setReportData({ sales: salesRes.data, expenses: expRes.data });
            // Small delay to ensure state is set before printing
            setTimeout(() => {
                handlePrint();
                setReportLoading(false);
            }, 800);
        } catch (err) {
            console.error(err);
            setReportLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    const cards = [
        {
            title: t('total_revenue'),
            value: `৳${ln(stats?.totalRevenue || 0)}`,
            icon: DollarSign,
            color: 'bg-indigo-500',
            trend: `+${ln(12)}%`,
            positive: true
        },
        {
            title: t('net_profit'),
            value: `৳${ln(stats?.netProfit || 0)}`,
            icon: TrendingUp,
            color: 'bg-emerald-500',
            trend: `+${ln(8)}%`,
            positive: true
        },
        {
            title: t('total_sales'),
            value: ln(stats?.totalSalesCount || 0),
            icon: ShoppingCart,
            color: 'bg-amber-500',
            trend: `-${ln(2)}%`,
            positive: false
        },
        {
            title: t('critical_stock'),
            value: ln(stats?.lowStockBooks || 0),
            icon: AlertTriangle,
            color: 'bg-rose-500',
            trend: 'Action Reqd',
            positive: false
        },
    ];

    // Simplified Professional Financial Voucher
    const FinancialVoucher = () => (
        <div ref={reportRef} id="report-voucher" className="p-12 bg-white text-slate-800 font-sans min-h-screen text-[12px]">
            {/* Minimalist Header */}
            <div className="border-b-2 border-slate-200 pb-6 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">JU BOOK SHOP</h1>
                    <p className="text-slate-500 font-medium text-[10px] mt-1 uppercase tracking-widest">{t('financial_report_title')}</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-slate-900 underline underline-offset-4">{t('official_voucher')}</p>
                    <p className="text-[10px] text-slate-500 mt-2 italic">{t('issue_date')}: {new Date().toLocaleDateString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</p>
                </div>
            </div>

            {/* Compact Financial Snapshot */}
            <div className="my-8">
                <div className="grid grid-cols-3 gap-6">
                    <div className="border-l-4 border-slate-900 pl-4 py-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('gross_income')}</p>
                        <p className="text-lg font-bold text-slate-900">৳{ln(stats.totalRevenue)}</p>
                    </div>
                    <div className="border-l-4 border-rose-500 pl-4 py-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('operational_expenses')}</p>
                        <p className="text-lg font-bold text-slate-900">৳{ln(stats.totalExpenses)}</p>
                    </div>
                    <div className="border-l-4 border-blue-600 pl-4 py-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('net_profit')}</p>
                        <p className="text-lg font-bold text-blue-700">৳{ln(stats.netProfit)}</p>
                    </div>
                </div>
            </div>

            {/* Calculations Table */}
            <div className="bg-slate-50 rounded-lg p-6 my-8 border border-slate-100">
                <table className="w-full text-[11px]">
                    <tbody>
                        <tr className="border-b border-slate-200">
                            <td className="py-2 text-slate-500 font-medium">{t('total_revenue_from_sales')}</td>
                            <td className="py-2 text-right font-bold text-slate-900">৳{ln(stats.totalRevenue)}</td>
                        </tr>
                        <tr className="border-b border-slate-200">
                            <td className="py-2 text-slate-500 font-medium">{t('cost_of_books')}</td>
                            <td className="py-2 text-right font-bold text-slate-900">(-) ৳{ln(stats.totalRevenue - stats.totalProfit)}</td>
                        </tr>
                        <tr className="border-b border-slate-200">
                            <td className="py-2 text-slate-500 font-medium">{t('shop_operating_expenses')}</td>
                            <td className="py-2 text-right font-bold text-rose-600">(-) ৳{ln(stats.totalExpenses)}</td>
                        </tr>
                        <tr>
                            <td className="py-3 text-slate-900 font-black uppercase tracking-tight">{t('final_net_surplus')}</td>
                            <td className="py-3 text-right text-lg font-black text-blue-700">৳{ln(stats.netProfit)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Audit Tables */}
            <div className="space-y-10">
                {/* Sales Section */}
                <section>
                    <h3 className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 mb-3 pb-1 tracking-widest leading-none">
                        {t('recent_sales_audit')}
                    </h3>
                    <table className="w-full border-collapse">
                        <thead className="border-y border-slate-900">
                            <tr className="text-[9px] font-black text-slate-900 text-left uppercase">
                                <th className="py-2">{t('date')}</th>
                                <th className="py-2">{t('item_description')}</th>
                                <th className="py-2">{t('qty')}</th>
                                <th className="py-2 text-right">{t('amount')} (৳)</th>
                            </tr>
                        </thead>
                        <tbody className="text-[10px]">
                            {reportData?.sales?.slice(0, 50).map((sale, i) => (
                                <tr key={i} className="border-b border-slate-50 text-slate-600">
                                    <td className="py-2 font-mono">{new Date(sale.createdAt).toLocaleDateString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</td>
                                    <td className="py-2 font-bold text-slate-900">{sale.book?.title}</td>
                                    <td className="py-2">{ln(sale.quantity)}</td>
                                    <td className="py-2 text-right font-bold">{ln(sale.totalAmount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* Expenses Section */}
                <section>
                    <h3 className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 mb-3 pb-1 tracking-widest leading-none">
                        {t('expense_audit_records')}
                    </h3>
                    <table className="w-full border-collapse">
                        <thead className="border-y border-slate-900">
                            <tr className="text-[9px] font-black text-slate-900 text-left uppercase">
                                <th className="py-2">{t('date')}</th>
                                <th className="py-2">{t('category')}</th>
                                <th className="py-2">{t('description')}</th>
                                <th className="py-2 text-right">{t('amount')} (৳)</th>
                            </tr>
                        </thead>
                        <tbody className="text-[10px]">
                            {reportData?.expenses?.map((exp, i) => (
                                <tr key={i} className="border-b border-slate-50 text-slate-600">
                                    <td className="py-2 font-mono">{new Date(exp.date).toLocaleDateString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</td>
                                    <td className="py-2 font-bold uppercase text-[8px] tracking-tight">{exp.category}</td>
                                    <td className="py-2">{exp.description}</td>
                                    <td className="py-2 text-right font-bold text-rose-600">{ln(exp.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>

            {/* Compact Footer */}
            <div className="mt-auto pt-16 grid grid-cols-2 gap-20">
                <div className="border-t border-slate-200 pt-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{t('inventory_manager')}</p>
                </div>
                <div className="border-t border-slate-200 pt-3 text-right">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{t('chief_executive')}</p>
                </div>
            </div>
            <p className="mt-10 text-center text-[8px] text-slate-300 font-medium uppercase tracking-[0.4em]">
                {t('verified_report_footer')}
            </p>
        </div>
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Hidden Print Wrapper - Accessible to print library but invisible to user */}
            <div className="opacity-0 pointer-events-none absolute -z-50 overflow-hidden h-0 w-0">
                {stats && <FinancialVoucher />}
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight italic uppercase">{t('business_intelligence')}</h1>
                    <p className="text-slate-500 text-sm">{t('real_time_analytics')}</p>
                </div>
                <div className="bg-white p-1.5 rounded-xl flex gap-1 shadow-sm border border-slate-100">
                    <button
                        onClick={() => setPeriod('daily')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${period === 'daily' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        {t('daily')}
                    </button>
                    <button
                        onClick={() => setPeriod('monthly')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${period === 'monthly' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        {t('monthly')}
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all group">
                        <div className="flex justify-between items-start mb-3">
                            <div className={`${card.color} p-2.5 rounded-xl text-white shadow-md`}>
                                <card.icon size={20} />
                            </div>
                            <div className={`flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${card.positive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {card.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                {card.trend}
                            </div>
                        </div>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{card.title}</p>
                        <h3 className="text-xl font-black text-slate-900 mt-0.5 tracking-tight italic">
                            {card.value}
                        </h3>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sales Trend */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">{t('sales_velocity')}</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{period === 'daily' ? t('daily') : t('monthly')} revenue performance graph</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg">
                            <Layers size={18} className="text-slate-400" />
                        </div>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trend}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                                    cursor={{ stroke: '#4f46e5', strokeWidth: 2 }}
                                />
                                <Area type="monotone" dataKey="totalSales" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Info List */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h3 className="text-lg font-black text-slate-900 mb-5 uppercase italic tracking-tighter">{t('inventory_status')}</h3>
                    <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="bg-indigo-100 p-2.5 rounded-lg text-indigo-600 shadow-sm">
                                <BookOpen size={18} />
                            </div>
                            <div>
                                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">{t('catalog_size')}</p>
                                <p className="text-base font-black text-slate-900 mt-1 italic">{ln(stats?.totalBooks || 0)} {t('titles')}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('health_metrics')}</p>
                            {stats?.lowStockBooks > 0 ? (
                                <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 flex items-start gap-3">
                                    <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-black text-rose-900 uppercase italic">{ln(stats.lowStockBooks)} {t('critical_stock')}</p>
                                        <p className="text-[10px] text-rose-700 mt-1 leading-relaxed">Immediate restock required to maintain service continuity.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-start gap-3">
                                    <TrendingUp size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-black text-emerald-900 uppercase italic">{t('all_stocks_healthy')}</p>
                                        <p className="text-[10px] text-emerald-700 mt-1">Inventory levels are optimized across all categories.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={prepareAndPrintReport}
                        disabled={reportLoading}
                        className="mt-6 w-full bg-slate-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 italic"
                    >
                        {reportLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                {t('processing')}
                            </>
                        ) : (
                            <>
                                <FileText size={14} />
                                {t('export_ledger')}
                            </>
                        )}
                    </button>
                </div>
            </div>
            {/* Bottom Row Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Selling Books Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">{t('market_volume')}</h3>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">High-traffic items (30D)</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg">
                            <TrendingUp size={18} className="text-slate-400" />
                        </div>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topBooks} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="title"
                                    type="category"
                                    width={80}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 9, fontWeight: 'bold' }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px' }}
                                />
                                <Bar dataKey="totalSold" radius={[0, 8, 8, 0]}>
                                    {topBooks.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Performers List */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <h3 className="text-xl font-bold text-slate-900 mb-6 uppercase tracking-tighter italic">{t('top_performers')}</h3>
                    <div className="space-y-4">
                        {topBooks.slice(0, 5).map((book, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs italic">
                                        #{idx + 1}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm leading-tight uppercase">{book.title}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{t('total_revenue')}: ৳{ln(book.revenue)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-blue-600 italic">{ln(book.totalSold)} {t('sold')}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
