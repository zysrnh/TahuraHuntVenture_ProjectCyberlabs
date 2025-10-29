import { Head, useForm } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function PlayerLogin() {
    const [fadeIn, setFadeIn] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        unique_code: ''
    });

    useEffect(() => {
        setTimeout(() => setFadeIn(true), 100);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('player.authenticate'), {
            preserveScroll: true,
        });
    };

    const handleInputChange = (e) => {
        const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (value.length <= 6) {
            setData('unique_code', value);
        }
    };

    return (
        <>
            <Head title="Player Login - Tahura Archery" />
            
            <div className="min-h-screen flex">
                {/* Left Side - Background Image (Desktop) */}
                <div 
                    className="hidden lg:block lg:w-1/2 relative"
                    style={{
                        backgroundImage: 'url(/images/RegisTAM.jpg)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="absolute inset-0 bg-black/30"></div>
                    
                    {/* Logo Section */}
                    <div className="absolute top-8 left-8 z-10">
                        <img
                            src="/images/LogoTahura.png"
                            alt="Tahura"
                            className="h-28 w-28 object-contain animate-[fadeInDown_0.8s_ease-out]"
                        />
                    </div>

                    <div className="absolute top-8 right-8 flex items-center gap-6 z-10">
                        <img
                            src="/images/LogoPerpani.png"
                            alt="Perpani"
                            className="h-20 w-20 object-contain animate-[fadeInDown_0.8s_ease-out_0.2s_both]"
                        />
                        <img
                            src="/images/LogoBACS.png"
                            alt="BACS"
                            className="h-20 w-20 object-contain animate-[fadeInDown_0.8s_ease-out_0.4s_both]"
                        />
                    </div>

                    <div className="absolute bottom-8 left-8 text-white z-10">
                        <p className="text-sm font-semibold drop-shadow-lg">
                            Copyright 2025 © Tahura Archery Huntventure
                        </p>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gradient-to-br from-green-50 to-emerald-50">
                    <div className={`w-full max-w-md transition-all duration-1000 ${fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        
                        {/* Mobile Logo */}
                        <div className="flex justify-center items-center gap-4 mb-8 lg:hidden">
                            <img src="/images/LogoTahura.png" alt="Tahura" className="h-12 w-12 object-contain" />
                            <img src="/images/LogoPerpani.png" alt="Perpani" className="h-16 w-16 object-contain" />
                            <img src="/images/LogoBACS.png" alt="BACS" className="h-12 w-12 object-contain" />
                        </div>

                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-4 shadow-lg">
                                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-black text-gray-900 mb-2">
                                Player Login
                            </h1>
                            <p className="text-gray-600">
                                Masukkan kode unik Anda untuk melanjutkan
                            </p>
                        </div>

                        {/* Login Form Card */}
                        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-green-100">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-3">
                                        Kode Unik (6 Karakter)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.unique_code}
                                        onChange={handleInputChange}
                                        placeholder="Contoh: ABC123"
                                        maxLength={6}
                                        className={`w-full px-6 py-4 text-2xl font-bold text-center tracking-widest border-2 rounded-xl transition-all uppercase ${
                                            errors.unique_code 
                                                ? 'border-red-400 bg-red-50' 
                                                : 'border-gray-300 focus:border-green-500 focus:ring-4 focus:ring-green-200'
                                        }`}
                                        autoFocus
                                    />
                                    
                                    <div className="mt-2 flex items-center justify-center gap-2">
                                        {[...Array(6)].map((_, i) => (
                                            <div 
                                                key={i}
                                                className={`w-3 h-3 rounded-full transition-all ${
                                                    i < data.unique_code.length 
                                                        ? 'bg-green-500 scale-110' 
                                                        : 'bg-gray-300'
                                                }`}
                                            />
                                        ))}
                                    </div>

                                    {errors.unique_code && (
                                        <p className="mt-3 text-sm text-red-600 flex items-center gap-2 justify-center">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            {errors.unique_code}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || data.unique_code.length !== 6}
                                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                                        processing || data.unique_code.length !== 6
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
                                    }`}
                                >
                                    {processing ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Memverifikasi...
                                        </span>
                                    ) : (
                                        'MASUK'
                                    )}
                                </button>
                            </form>

                            {/* Info Box */}
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="flex gap-3">
                                    <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <div className="text-sm text-blue-800">
                                        <p className="font-semibold mb-1">Informasi:</p>
                                        <p>Kode unik Anda sudah dikirim melalui WhatsApp saat registrasi. Periksa pesan WhatsApp Anda atau hubungi panitia jika mengalami kendala.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Back to Home */}
                        <div className="mt-6 text-center">
                            <a 
                                href="/"
                                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold transition-all hover:gap-3"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                                Kembali ke Beranda
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </>
    );
}