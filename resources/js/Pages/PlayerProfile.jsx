import { Head } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function PlayerProfile({ player }) {
    const [fadeIn, setFadeIn] = useState(false);
    const [showStartModal, setShowStartModal] = useState(false);
    const [roundName, setRoundName] = useState('');

    useEffect(() => {
        setTimeout(() => setFadeIn(true), 100);
    }, []);

    // Handle start scoring with round name
    const handleStartScoring = () => {
        if (!roundName.trim()) {
            alert('Silakan masukkan nama round terlebih dahulu.');
            return;
        }
        
        // Save round name to localStorage
        localStorage.setItem('current_round_name', roundName.trim());
        
        // Redirect to scoring page
        window.location.href = '/player/scoring';
    };

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    };

    return (
        <>
            <Head title={`Profil - ${player.name}`} />
            
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
                {/* Header */}
                <div className="bg-white shadow-md border-b-4 border-green-500">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <img src="/images/LogoTahura.png" alt="Tahura" className="h-12 w-12 object-contain" />
                                <div>
                                    <h1 className="text-xl font-bold text-gray-900">Tahura Archery</h1>
                                    <p className="text-sm text-gray-600">Huntventure Tournament</p>
                                </div>
                            </div>
                            
                            <form action="/player/logout" method="POST">
                                <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')} />
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-all"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    Keluar
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className={`transition-all duration-1000 ${fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        
                        {/* Welcome Banner */}
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-white/80 text-sm font-semibold">Selamat Datang,</p>
                                    <h2 className="text-3xl font-bold">{player.name}</h2>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 inline-flex">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                </svg>
                                <span className="font-mono font-bold text-lg tracking-wider">{player.unique_code}</span>
                            </div>
                        </div>

                        {/* Profile Card */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                            <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Data Peserta
                                </h3>
                            </div>
                            
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Name */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Nama Lengkap</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.name || '-'}
                                        </p>
                                    </div>

                                    {/* Phone */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">No. WhatsApp</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.phone || '-'}
                                        </p>
                                    </div>

                                    {/* Gender */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Jenis Kelamin</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.gender === 'male' ? 'Laki-laki' : player.gender === 'female' ? 'Perempuan' : '-'}
                                        </p>
                                    </div>

                                    {/* Age */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Usia</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.age ? `${player.age} Tahun` : '-'}
                                        </p>
                                    </div>

                                    {/* Category */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Kategori</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.category || '-'}
                                        </p>
                                    </div>

                                    {/* Club */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Klub/Sekolah</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.club || '-'}
                                        </p>
                                    </div>

                                    {/* Domicile */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Domisili</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {player.domicile || '-'}
                                        </p>
                                    </div>

                                    {/* Registration Date */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Tanggal Registrasi</label>
                                        <p className="text-lg font-bold text-gray-900 bg-gray-50 px-4 py-3 rounded-lg">
                                            {formatDate(player.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-1 gap-4">
                            <a
                                href="/player/scoring"
                                className="flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-5 rounded-xl font-bold text-xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Mulai Scoring
                            </a>

                            <button
                                onClick={() => window.print()}
                                className="flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-700 px-6 py-4 rounded-xl font-bold text-lg shadow-lg border-2 border-gray-200 hover:border-gray-300 transition-all"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Cetak Data
                            </button>
                        </div>

                        {/* Info Alert */}
                        <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                            <div className="flex gap-3">
                                <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                <div className="text-sm text-blue-800">
                                    <p className="font-semibold mb-1">Penting:</p>
                                    <p>Pastikan data Anda sudah benar. Jika ada kesalahan, silakan hubungi panitia untuk pembaruan data.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-12 py-6 text-center text-gray-600 text-sm">
                    <p>Copyright 2025 © Tahura Archery Huntventure</p>
                </div>
            </div>
        </>
    );
}