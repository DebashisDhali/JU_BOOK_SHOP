import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { BookOpen, AlertCircle } from 'lucide-react';

const Login = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data } = await axios.post('http://localhost:5000/api/users/login', {
                email,
                password,
            });
            login(data);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || t('login_failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 font-sans">
            {/* Left Side: Illustration & Branding */}
            <div className="hidden lg:flex flex-col justify-center items-center bg-slate-900 text-white p-16 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
                    <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                </div>

                <div className="relative z-10 text-center space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="glass p-10 rounded-[48px] inline-block shadow-2xl border border-white/10 group hover:scale-110 transition-transform duration-500">
                        <BookOpen size={100} className="text-white drop-shadow-2xl" />
                    </div>
                    <div className="space-y-6">
                        <h1 className="text-6xl font-black tracking-tighter leading-tight italic uppercase">
                            JU <span className="text-indigo-400">Book</span> Shop <br />
                            <span className="text-3xl tracking-[0.3em] font-light opacity-50 block mt-2">v2.0 PRO</span>
                        </h1>
                        <p className="text-xl text-slate-400 max-w-md mx-auto leading-relaxed font-medium">
                            Smart barcode-based management for the next generation of academic retail.
                        </p>
                    </div>
                </div>

                <div className="absolute bottom-10 left-10 text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">
                    Powered by Antigravity OS
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="flex flex-col justify-center items-center p-8 md:p-24 relative">
                <div className="w-full max-w-md space-y-12">
                    <div className="text-center lg:text-left">
                        <div className="lg:hidden flex justify-center mb-10">
                            <div className="bg-indigo-600 p-5 rounded-3xl shadow-2xl shadow-indigo-600/30">
                                <BookOpen size={40} className="text-white" />
                            </div>
                        </div>
                        <h2 className="text-5xl font-black text-slate-900 tracking-tighter italic uppercase">{t('welcome_back')}</h2>
                        <p className="text-slate-500 mt-4 font-medium text-lg">{t('secure_access')}</p>
                    </div>

                    {error && (
                        <div className="bg-rose-50 text-rose-600 p-6 rounded-[28px] flex items-center gap-4 border border-rose-100 animate-in slide-in-from-top-4 duration-500 italic font-bold">
                            <AlertCircle size={24} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t('work_email')}</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-8 py-6 bg-white border-2 border-slate-100 rounded-[32px] focus:border-indigo-600 focus:shadow-2xl focus:shadow-indigo-600/10 transition-all outline-none text-slate-900 font-bold"
                                placeholder="name@ju.edu"
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{t('master_password')}</label>
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-8 py-6 bg-white border-2 border-slate-100 rounded-[32px] focus:border-indigo-600 focus:shadow-2xl focus:shadow-indigo-600/10 transition-all outline-none text-slate-900 font-bold"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white py-6 rounded-[32px] font-black text-xl italic uppercase tracking-tighter hover:bg-slate-800 hover:translate-y-[-4px] active:translate-y-[0] transition-all shadow-2xl shadow-slate-200 disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden relative"
                        >
                            <span className="relative z-10">
                                {loading ? t('verifying') : `${t('initialize_session')} ↵`}
                            </span>
                        </button>
                    </form>

                    <div className="text-center pt-8">
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                            {t('restricted_access')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
