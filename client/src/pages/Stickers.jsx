import { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import jsbarcode from 'jsbarcode';
import { useReactToPrint } from 'react-to-print';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Printer, Search, LayoutGrid, Trash2, PlusCircle, Trash, XCircle } from 'lucide-react';

const Stickers = () => {
    const { user } = useContext(AuthContext);
    const { t } = useTranslation();
    const [books, setBooks] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [printBatch, setPrintBatch] = useState([]); // List of { book, quantity }
    const printRef = useRef(null);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/books', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setBooks(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchBooks();
    }, [user]);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
    });

    const addToBatch = () => {
        if (!selectedBook) return;

        // If book already in batch, update quantity
        const existingIdx = printBatch.findIndex(item => item.book._id === selectedBook._id);
        if (existingIdx > -1) {
            const newBatch = [...printBatch];
            newBatch[existingIdx].quantity += quantity;
            setPrintBatch(newBatch);
        } else {
            setPrintBatch([...printBatch, { book: selectedBook, quantity }]);
        }

        // Reset selection for next book
        setSelectedBook(null);
        setQuantity(1);
        setSearchTerm('');
    };

    const removeFromBatch = (bookId) => {
        setPrintBatch(printBatch.filter(item => item.book._id !== bookId));
    };

    const clearBatch = () => setPrintBatch([]);

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.barcode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalStickers = printBatch.reduce((acc, item) => acc + item.quantity, 0);

    // Component for individual sticker
    const Sticker = ({ book }) => {
        const svgRef = useRef(null);

        useEffect(() => {
            if (svgRef.current) {
                jsbarcode(svgRef.current, book.barcode, {
                    format: "CODE128",
                    width: 1.2,
                    height: 35,
                    displayValue: true,
                    fontSize: 10,
                    margin: 2
                });
            }
        }, [book]);

        return (
            <div className="w-full aspect-[4/3] bg-white border border-slate-200 rounded-lg p-3 flex flex-col items-center justify-between shadow-sm overflow-hidden sticker-card">
                <div className="text-center w-full">
                    <p className="text-[10px] font-black uppercase tracking-tight truncate w-full px-1">{book.title}</p>
                    <p className="text-[8px] text-slate-500 font-bold">JU BOOK SHOP</p>
                </div>
                <div className="flex justify-center w-full overflow-hidden">
                    <svg ref={svgRef}></svg>
                </div>
                <div className="w-full flex justify-between items-center px-1 border-t border-slate-50 pt-1">
                    <p className="text-[8px] font-mono font-bold text-slate-400">{book.category}</p>
                    <p className="text-[10px] font-black text-slate-900">৳{book.sellingPrice}</p>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('stickers')}</h1>
                    <p className="text-slate-500">{t('stickers_desc')}</p>
                </div>
                {printBatch.length > 0 && (
                    <div className="flex gap-4">
                        <button
                            onClick={clearBatch}
                            className="flex items-center gap-2 bg-rose-50 text-rose-600 px-6 py-4 rounded-2xl font-bold hover:bg-rose-100 transition-all"
                        >
                            <Trash2 size={18} />
                            {t('clear_all')}
                        </button>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-slate-800 transition-all shadow-2xl"
                        >
                            <Printer size={20} />
                            {t('print_stickers', { count: totalStickers })}
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* 1. Book Picker */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b pb-4">{t('step_1_pick_book')}</h3>
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder={t('search_placeholder')}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="max-h-[250px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                            {filteredBooks.length > 0 ? filteredBooks.map(book => (
                                <button
                                    key={book._id}
                                    onClick={() => setSelectedBook(book)}
                                    className={`w-full p-4 rounded-2xl text-left transition-all border-2 ${selectedBook?._id === book._id ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-slate-50 border-transparent text-slate-900 hover:bg-slate-100'
                                        }`}
                                >
                                    <p className="font-bold text-sm leading-tight">{book.title}</p>
                                    <div className="flex justify-between items-center mt-1">
                                        <p className={`text-[10px] uppercase font-bold ${selectedBook?._id === book._id ? 'text-blue-100' : 'text-slate-400'}`}>{book.barcode}</p>
                                        <p className="text-[10px] font-black italic">৳{book.sellingPrice}</p>
                                    </div>
                                </button>
                            )) : (
                                <p className="text-center text-slate-400 py-8 text-sm italic">{t('no_books_found')}</p>
                            )}
                        </div>

                        {selectedBook && (
                            <div className="space-y-4 pt-4 border-t border-slate-100 animate-in slide-in-from-bottom-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t('quantity')}</label>
                                    <span className="text-blue-600 font-bold text-xs uppercase italic">{t('selected')}: {selectedBook.title}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-12 bg-slate-100 rounded-xl font-black text-xl hover:bg-slate-200 transition-all">-</button>
                                    <input
                                        type="number"
                                        className="flex-1 text-center py-4 bg-slate-50 rounded-xl font-black text-xl border-none"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                    />
                                    <button onClick={() => setQuantity(quantity + 1)} className="w-12 h-12 bg-slate-100 rounded-xl font-black text-xl hover:bg-slate-200 transition-all">+</button>
                                </div>
                                <button
                                    onClick={addToBatch}
                                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase italic tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <PlusCircle size={20} />
                                    {t('add_to_batch')}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* 2. Batch List */}
                    <div className="bg-slate-900 p-6 rounded-[32px] text-white space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-black uppercase tracking-widest italic text-blue-400">{t('current_batch')}</h3>
                            <span className="bg-blue-600 text-[10px] px-2 py-1 rounded-full font-black italic">{printBatch.length} {t('titles')}</span>
                        </div>
                        <div className="space-y-3 max-h-[300px] overflow-auto pr-2 custom-scrollbar">
                            {printBatch.length === 0 ? (
                                <p className="text-slate-600 text-center py-10 italic text-sm font-bold uppercase">{t('empty_batch')}</p>
                            ) : (
                                printBatch.map((item, idx) => (
                                    <div key={idx} className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between group border border-slate-700 hover:border-blue-500/50 transition-all">
                                        <div>
                                            <p className="font-bold text-sm truncate w-40 leading-tight uppercase tracking-tight">{item.book.title}</p>
                                            <p className="text-[10px] text-blue-400 font-black italic mt-1">{item.quantity} {t('stickers_lowercase')}</p>
                                        </div>
                                        <button onClick={() => removeFromBatch(item.book._id)} className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                                            <Trash size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. Live Preview Area */}
                <div className="lg:col-span-8">
                    <div className="bg-slate-50 rounded-[40px] p-8 border border-slate-200 h-full flex flex-col min-h-[600px] shadow-inner">
                        <div className="w-full flex items-center justify-between mb-8">
                            <h3 className="text-slate-900 font-black italic uppercase tracking-tighter text-xl">{t('print_preview')}</h3>
                            {printBatch.length > 0 && (
                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-200">
                                    {totalStickers} {t('ready_on_sheet')}
                                </p>
                            )}
                        </div>

                        {printBatch.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-6 opacity-40">
                                <LayoutGrid size={120} strokeWidth={1} />
                                <div className="text-center">
                                    <p className="font-black text-2xl uppercase italic tracking-tighter">{t('empty_batch')}</p>
                                    <p className="text-sm font-bold uppercase mt-2">{t('empty_batch_hint')}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="relative bg-white p-6 rounded-[32px] shadow-2xl w-full flex-1 overflow-auto max-h-[800px] border-8 border-slate-900/5">
                                <div ref={printRef} id="print-section" className="bg-white w-full grid grid-cols-4 gap-2">
                                    {printBatch.map((batchItem) => (
                                        Array.from({ length: batchItem.quantity }).map((_, i) => (
                                            <Sticker key={`${batchItem.book._id}-${i}`} book={batchItem.book} />
                                        ))
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Stickers;
