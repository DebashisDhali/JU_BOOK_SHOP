import { useState, useRef, useContext, useEffect } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useReactToPrint } from 'react-to-print';
import { useTranslation } from 'react-i18next';
import {
    Barcode,
    ShoppingCart,
    Trash2,
    CheckCircle2,
    AlertCircle,
    Receipt,
    User,
    Calendar,
    Zap,
    Search,
    Printer
} from 'lucide-react';

const POS = () => {
    const { user } = useContext(AuthContext);
    const { t, i18n } = useTranslation();

    const ln = (number) => {
        if (number === undefined || number === null) return i18n.language.startsWith('bn') ? '০' : '0';
        return new Intl.NumberFormat(i18n.language.startsWith('bn') ? 'bn-BD' : 'en-GB').format(number);
    };

    const [scanInput, setScanInput] = useState('');
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('posCart');
        return savedCart ? JSON.parse(savedCart) : [];
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isProcessing, setIsProcessing] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [lastTransaction, setLastTransaction] = useState(null);
    const inputRef = useRef(null);
    const receiptRef = useRef(null);

    const handlePrintReceipt = useReactToPrint({
        contentRef: receiptRef,
    });

    useEffect(() => {
        localStorage.setItem('posCart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // Search books as user types (Manual Search)
    useEffect(() => {
        const searchBooks = async () => {
            if (searchQuery.length < 2) {
                setSearchResults([]);
                return;
            }
            try {
                const { data } = await axios.get(`http://localhost:5000/api/books?keyword=${searchQuery}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setSearchResults(data);
            } catch (err) {
                console.error(err);
            }
        };
        const timeout = setTimeout(searchBooks, 300);
        return () => clearTimeout(timeout);
    }, [searchQuery, user.token]);

    const addToCart = (book) => {
        if (book.currentStock <= 0) {
            setMessage({ type: 'error', text: `Out of Stock: ${book.title} (0 copies left)` });
            return;
        }

        const existing = cart.find(item => item.barcode === book.barcode);
        if (existing) {
            if (existing.quantity >= book.currentStock) {
                setMessage({ type: 'error', text: `Limit reached: Only ${book.currentStock} copies in stock` });
                return;
            }
            setCart(cart.map(item =>
                item.barcode === book.barcode
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, { ...book, quantity: 1 }]);
        }
        setMessage({ type: 'success', text: `${t('basket')} : ${book.title}` });
    };

    const handleScan = async (e) => {
        e.preventDefault();
        if (!scanInput) return;

        try {
            const { data } = await axios.get(`http://localhost:5000/api/books/barcode/${scanInput}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            addToCart(data);
            setScanInput('');
        } catch (err) {
            setMessage({ type: 'error', text: 'Book not found or scan failed' });
            setScanInput('');
        }
    };

    const removeFromCart = (barcode) => {
        setCart(cart.filter(item => item.barcode !== barcode));
    };

    const clearCart = () => {
        setCart([]);
        setLastTransaction(null);
        setMessage({ type: 'success', text: t('empty_basket') });
    };

    const updatePrice = (barcode, newPrice) => {
        setCart(cart.map(item => {
            if (item.barcode === barcode) {
                return { ...item, sellingPrice: Number(newPrice) };
            }
            return item;
        }));
    };

    const total = cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);

    const checkout = async () => {
        if (cart.length === 0) return;
        setIsProcessing(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const transactionItems = [...cart];

            for (const item of transactionItems) {
                await axios.post('http://localhost:5000/api/sales', {
                    barcode: item.barcode,
                    quantity: item.quantity,
                    sellingPrice: item.sellingPrice
                }, config);
            }

            setLastTransaction({
                items: transactionItems,
                total,
                date: new Date(),
                seller: user.name
            });
            setCart([]);
            setMessage({ type: 'success', text: t('complete_sale') });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Checkout failed' });
        } finally {
            setIsProcessing(false);
        }
    };

    const updateQuantity = (barcode, delta) => {
        setCart(prevCart => prevCart.map(item => {
            if (item.barcode === barcode) {
                const newQty = item.quantity + delta;
                if (delta > 0 && newQty > item.currentStock) {
                    setMessage({ type: 'error', text: `Stock Limit: Only ${item.currentStock} copies available` });
                    return item;
                }
                const finalQty = Math.max(1, newQty);
                return { ...item, quantity: finalQty };
            }
            return item;
        }));
    };

    // Printer-friendly receipt component
    const POSReceipt = ({ data }) => (
        <div ref={receiptRef} className="p-8 bg-white text-slate-800 font-mono text-[10px] w-[80mm] pos-receipt-print">
            <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
                <h1 className="text-xl font-bold tracking-tighter">JU BOOK SHOP</h1>
                <p>Campus Main Gate, Savar</p>
                <p>Phone: +880 1XXX-XXXXXX</p>
                <div className="mt-2 text-[8px] uppercase font-bold text-slate-400">Official Sale Receipt</div>
            </div>

            <div className="space-y-1 mb-4 border-b border-dashed border-slate-300 pb-2">
                <div className="flex justify-between"><span>Date:</span> <span>{data.date.toLocaleString(i18n.language === 'bn' ? 'bn-BD' : 'en-GB')}</span></div>
                <div className="flex justify-between"><span>Seller:</span> <span>{data.seller}</span></div>
                <div className="flex justify-between"><span>Status:</span> <span>PAID</span></div>
            </div>

            <table className="w-full mb-4">
                <thead className="border-b border-slate-200">
                    <tr className="text-left">
                        <th className="py-2">Item</th>
                        <th className="py-2">Qty</th>
                        <th className="py-2 text-right">Total</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 italic">
                    {data.items.map((item, i) => (
                        <tr key={i}>
                            <td className="py-2 pr-2">{item.title.substring(0, 15)}...</td>
                            <td className="py-2">{ln(item.quantity)}</td>
                            <td className="py-2 text-right">৳{ln(item.sellingPrice * item.quantity)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="border-t-2 border-slate-900 pt-2 space-y-1">
                <div className="flex justify-between font-bold text-sm">
                    <span>GRAND TOTAL:</span>
                    <span>৳{ln(data.total)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Paid via:</span>
                    <span>CASH / HAND</span>
                </div>
            </div>

            <div className="mt-8 text-center border-t border-dashed border-slate-300 pt-4">
                <p className="font-bold">Thank you for your purchase!</p>
                <p className="text-[8px] mt-1 text-slate-400 uppercase">Return policy applies within 7 days</p>
                <div className="mt-4 flex justify-center">
                    <Barcode size={32} className="opacity-20" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col gap-4 animate-in fade-in duration-500">
            {/* Hidden Receipt Area */}
            <div className="hidden">
                {lastTransaction && <POSReceipt data={lastTransaction} />}
            </div>

            {/* Main Grid */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">

                {/* Left: Scan & Cart */}
                <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
                    {/* Scan & Manual Search Area */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* 1. Barcode Terminal */}
                        <div className="bg-slate-900 p-5 rounded-[28px] shadow-lg relative overflow-hidden">
                            <h2 className="text-white text-[10px] font-black mb-3 flex items-center gap-2 italic tracking-widest uppercase">
                                <Zap className="text-indigo-400 fill-indigo-400" size={14} />
                                {t('checkout_terminal')}
                            </h2>
                            <form onSubmit={handleScan} className="relative">
                                <Barcode className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={scanInput}
                                    onChange={(e) => setScanInput(e.target.value)}
                                    placeholder={t('search_placeholder')}
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-800 text-white rounded-xl border-2 border-slate-700 focus:border-indigo-500 outline-none font-mono text-base"
                                />
                            </form>
                        </div>

                        {/* 2. Manual Search */}
                        <div className="bg-white p-5 rounded-[28px] shadow-sm border border-slate-100 flex flex-col">
                            <h2 className="text-slate-900 text-[10px] font-black mb-3 flex items-center gap-2 italic tracking-widest uppercase">
                                <Search className="text-indigo-600" size={14} />
                                {t('inventory')}
                            </h2>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={t('search_catalog')}
                                    className="w-full pl-4 pr-10 py-3.5 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-xl outline-none transition-all text-sm"
                                />
                                {searchResults.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 max-h-[250px] overflow-auto">
                                        {searchResults.map(book => (
                                            <button
                                                key={book._id}
                                                onClick={() => addToCart(book)}
                                                className="w-full p-4 hover:bg-indigo-50 text-left border-b border-slate-50 flex items-center justify-between group"
                                            >
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm group-hover:text-indigo-700">{book.title}</p>
                                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{book.barcode}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-black text-slate-900 text-sm">৳{ln(book.sellingPrice)}</p>
                                                    <p className="text-[9px] text-emerald-500 font-bold uppercase">{ln(book.currentStock)} {t('units')}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {message.text && (
                        <div className={`flex items-center justify-between gap-4 font-bold p-5 rounded-[24px] animate-in slide-in-from-top-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                            <div className="flex items-center gap-3">
                                {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                                <span className="text-base italic tracking-tight">{message.text}</span>
                            </div>
                            {message.type === 'success' && lastTransaction && (
                                <button
                                    onClick={handlePrintReceipt}
                                    className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-md"
                                >
                                    <Printer size={14} /> {t('print_receipt')}
                                </button>
                            )}
                        </div>
                    )}

                    {/* Cart List */}
                    <div className="flex-1 bg-white rounded-[28px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <h3 className="font-black text-slate-900 text-lg tracking-tight uppercase flex items-center gap-2 italic">
                                <ShoppingCart size={18} className="text-indigo-600" />
                                {t('basket')}
                            </h3>
                            <div className="flex items-center gap-3">
                                {cart.length > 0 && (
                                    <button
                                        onClick={clearCart}
                                        className="text-[10px] font-black text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all"
                                    >
                                        {t('clear_all')}
                                    </button>
                                )}
                                <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                                    {ln(cart.length)} {t('items')}
                                </span>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-200 gap-3 opacity-60">
                                    <ShoppingCart size={48} strokeWidth={1} />
                                    <p className="font-black text-sm uppercase tracking-widest italic">{t('empty_basket')}</p>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.barcode} className="flex items-center justify-between p-4 bg-slate-50 rounded-[20px] border border-slate-100 group hover:border-indigo-100 hover:bg-white transition-all">
                                        <div className="flex items-center gap-5">
                                            <div className="flex flex-col items-center gap-1.5 bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
                                                <button
                                                    onClick={(e) => { e.preventDefault(); updateQuantity(item.barcode, 1); }}
                                                    className="text-white bg-indigo-600 hover:bg-indigo-700 w-8 h-8 rounded-lg font-black transition-all active:scale-90 flex items-center justify-center text-sm"
                                                >
                                                    +
                                                </button>
                                                <div className="w-8 h-6 flex items-center justify-center font-black text-slate-900 text-base">
                                                    {ln(item.quantity)}
                                                </div>
                                                <button
                                                    onClick={(e) => { e.preventDefault(); updateQuantity(item.barcode, -1); }}
                                                    className="text-white bg-rose-500 hover:bg-rose-600 w-8 h-8 rounded-lg font-black transition-all active:scale-90 flex items-center justify-center text-sm"
                                                >
                                                    -
                                                </button>
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-base leading-tight uppercase tracking-tight">{item.title}</p>
                                                <p className="text-slate-400 text-[10px] mt-0.5 font-mono uppercase tracking-widest">#{item.barcode}</p>
                                                <div className="mt-1.5 flex flex-col gap-0.5">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none italic">{t('selling_price')}: ৳{ln(item.minSellingPrice)}-{ln(item.maxSellingPrice)}</span>
                                                    <span className={`text-[9px] font-black uppercase tracking-widest ${item.currentStock < 5 ? 'text-rose-500' : 'text-emerald-500'}`}>Stock: {ln(item.currentStock)} {t('units')}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 italic">{t('selling_price')}</p>
                                                <div className="relative">
                                                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                                                    <input
                                                        type="number"
                                                        value={item.sellingPrice}
                                                        onChange={(e) => updatePrice(item.barcode, e.target.value)}
                                                        className="w-20 pl-6 pr-2 py-2 bg-white border border-slate-200 rounded-lg font-black text-slate-900 outline-none focus:border-indigo-600 transition-all text-xs"
                                                    />
                                                </div>
                                            </div>
                                            <div className="text-right w-24">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">{t('total_revenue')}</p>
                                                <p className="text-lg font-black text-slate-900 italic tracking-tighter">৳{ln(item.sellingPrice * item.quantity)}</p>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.barcode)}
                                                className="p-2 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Summary & Checkout */}
                <div className="bg-slate-900 text-white rounded-[32px] shadow-xl p-6 md:p-8 flex flex-col h-full sticky top-0 border border-white/5">
                    <div className="flex-1 space-y-8">
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tighter uppercase mb-6 flex items-center gap-3 italic">
                                <Receipt className="text-indigo-400" />
                                {t('checkout_terminal')}
                            </h3>
                            <div className="space-y-3 bg-white/5 p-5 rounded-[24px] border border-white/5">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                                        <User size={12} /> {t('sold_by')}
                                    </span>
                                    <span className="font-black text-indigo-400 italic">{user?.name}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                                        <Calendar size={12} /> {t('transaction_date')}
                                    </span>
                                    <span className="font-black text-slate-300">
                                        {new Date().toLocaleDateString('en-GB')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t-2 border-dashed border-white/5 space-y-6">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">{t('items')}</span>
                                <span className="font-black text-slate-300">৳{ln(total)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Tax / Fee</span>
                                <span className="font-black text-emerald-500 italic">0.00</span>
                            </div>
                            <div className="flex justify-between items-center py-6 bg-indigo-600/10 px-6 rounded-[24px] border border-indigo-500/20">
                                <span className="text-indigo-400 font-black text-lg uppercase italic tracking-tighter">{t('grand_total')}</span>
                                <span className="font-black text-white text-3xl tracking-tighter italic">৳{ln(total)}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={checkout}
                        disabled={cart.length === 0 || isProcessing}
                        className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl italic uppercase tracking-tighter shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:translate-y-[-2px] active:translate-y-0 transition-all disabled:opacity-30 disabled:cursor-not-allowed group relative overflow-hidden mt-6"
                    >
                        {isProcessing ? (
                            <span className="flex items-center justify-center gap-3">
                                <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                                {t('processing')}
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                {t('complete_sale')} ↵
                            </span>
                        )}
                    </button>
                    <p className="text-center text-slate-600 text-[8px] uppercase font-black tracking-[0.4em] mt-6">
                        JU Terminal v2.0
                    </p>
                </div>

            </div>
        </div>
    );
};

export default POS;
