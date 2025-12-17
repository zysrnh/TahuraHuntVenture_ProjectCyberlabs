import { Head } from "@inertiajs/react";
import { useState, useEffect } from "react";
import PlayerSwitcher from "./PlayerSwitcher";

export default function PlayerProfile({ player, session_players = [], active_player_id }) {
    const [fadeIn, setFadeIn] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    // ✅ Make session_players available globally for PlayerSwitcher
    useEffect(() => {
        window.sessionPlayers = session_players;
    }, [session_players]);

    useEffect(() => {
        setTimeout(() => setFadeIn(true), 100);

        // Check saved theme preference
        const savedTheme = window.localStorage?.getItem('theme');
        if (savedTheme === 'dark') {
            setDarkMode(true);
        }
    }, []);

    const toggleTheme = () => {
        const newMode = !darkMode;
        setDarkMode(newMode);
        if (window.localStorage) {
            window.localStorage.setItem('theme', newMode ? 'dark' : 'light');
        }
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

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    return (
        <>
            <Head title={`Profil - ${player.name}`} />
            
            <div className={`min-h-screen transition-colors duration-300 ${darkMode
                ? 'bg-gradient-to-br from-zinc-900 via-neutral-900 to-stone-900'
                : 'bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50'
                }`}>
                {/* Header */}
                <div className={`shadow-lg transition-colors duration-300 sticky top-0 z-50 ${darkMode
                    ? 'bg-neutral-900'
                    : 'bg-slate-800'
                    }`}>
                    <div className="flex items-center gap-3 px-4 py-3">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        <div className="flex items-center gap-3 flex-1">
                            <img src="/images/LogoTahura.png" alt="Tahura" className="h-10 w-10 object-contain" />
                            <div className="text-left">
                                <div className={`text-base font-bold ${darkMode ? 'text-amber-400' : 'text-white'}`}>
                                    Tahura Archery
                                </div>
                                <div className="text-sm text-gray-400">Profile</div>
                            </div>
                        </div>

                        {/* ✅ Multi-Player Switcher */}
                        {session_players && session_players.length > 0 && (
                            <PlayerSwitcher 
                                currentPlayer={player}
                                darkMode={darkMode}
                            />
                        )}

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-lg transition-all ${darkMode
                                ? 'bg-amber-600 hover:bg-amber-700 text-black'
                                : 'bg-white/20 hover:bg-white/30 text-white'
                                }`}
                        >
                            {darkMode ? (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Dropdown Menu */}
                    {showMenu && (
                        <div className={`border-t shadow-xl ${darkMode
                            ? 'bg-neutral-900 border-neutral-800'
                            : 'bg-slate-800 border-slate-700'
                            }`}>
                            <a
                                href="/player/scoring"
                                className="block px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-white"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span>Mulai Scoring</span>
                                </div>
                            </a>
                            <a
                                href="/player/history"
                                className="block px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-white"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>Riwayat Score</span>
                                </div>
                            </a>
                            <form action="/player/logout" method="POST">
                                <input type="hidden" name="_token" value={csrfToken} />
                                <button
                                    type="submit"
                                    className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-red-400"
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        <span>Logout</span>
                                    </div>
                                </button>
                            </form>
                        </div>
                    )}
                </div>

                {/* Main Content */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                    <div className={`transition-all duration-1000 ${fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        
                        {/* ✅ Multi-Player Badge */}
                        {session_players && session_players.length > 1 && (
                            <div className={`mb-6 rounded-xl p-4 border-2 ${darkMode 
                                ? 'bg-amber-900/20 border-amber-600' 
                                : 'bg-blue-50 border-blue-300'
                            }`}>
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${darkMode ? 'bg-amber-600' : 'bg-blue-500'}`}>
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className={`font-bold ${darkMode ? 'text-amber-400' : 'text-blue-900'}`}>
                                            Mode Multi-Player Aktif
                                        </div>
                                        <div className={`text-sm ${darkMode ? 'text-amber-300' : 'text-blue-700'}`}>
                                            {session_players.length} pemain terdaftar di device ini
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Welcome Banner */}
                        <div className={`rounded-2xl p-6 sm:p-8 mb-6 sm:mb-8 shadow-xl transition-colors duration-300 ${darkMode
                            ? 'bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700'
                            : 'bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800'
                            }`}>
                            <div className="flex items-center gap-3 sm:gap-4 mb-4">
                                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ${darkMode ? 'bg-black/30' : 'bg-white/20'
                                    }`}>
                                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className={`text-xs sm:text-sm font-semibold ${darkMode ? 'text-amber-100' : 'text-white/80'
                                        }`}>Selamat Datang,</p>
                                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white break-words">
                                        {player.name}
                                    </h2>
                                </div>
                            </div>
                            <div className={`flex items-center gap-2 rounded-lg px-3 sm:px-4 py-2 inline-flex ${darkMode ? 'bg-black/30 backdrop-blur-sm' : 'bg-white/10 backdrop-blur-sm'
                                }`}>
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                </svg>
                                <span className="font-mono font-bold text-sm sm:text-base md:text-lg tracking-wider text-white break-all">
                                    {player.unique_code}
                                </span>
                            </div>
                        </div>

                        {/* Profile Card */}
                        <div className={`rounded-2xl shadow-xl overflow-hidden mb-6 sm:mb-8 transition-colors duration-300 ${darkMode ? 'bg-neutral-800' : 'bg-white'
                            }`}>
                            <div className={`px-4 sm:px-6 py-3 sm:py-4 ${darkMode
                                ? 'bg-gradient-to-r from-amber-600 to-yellow-600'
                                : 'bg-gradient-to-r from-slate-600 to-slate-700'
                                }`}>
                                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                                    <svg className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Data Peserta
                                </h3>
                            </div>
                            
                            <div className="p-4 sm:p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                    {/* Name */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Nama Lengkap</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg break-words ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.name || '-'}
                                        </p>
                                    </div>

                                    {/* Phone */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>No. WhatsApp</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg break-all ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.phone || '-'}
                                        </p>
                                    </div>

                                    {/* Gender */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Jenis Kelamin</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.gender === 'male' ? 'Laki-laki' : player.gender === 'female' ? 'Perempuan' : '-'}
                                        </p>
                                    </div>

                                    {/* Age */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Usia</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.age ? `${player.age} Tahun` : '-'}
                                        </p>
                                    </div>

                                    {/* Category */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Kategori</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg break-words ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.category || '-'}
                                        </p>
                                    </div>

                                    {/* Club */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Klub/Sekolah</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg break-words ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.club || '-'}
                                        </p>
                                    </div>

                                    {/* Domicile */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Domisili</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg break-words ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {player.domicile || '-'}
                                        </p>
                                    </div>

                                    {/* Registration Date */}
                                    <div className="space-y-2">
                                        <label className={`text-xs sm:text-sm font-semibold uppercase tracking-wide block ${darkMode ? 'text-gray-400' : 'text-slate-600'
                                            }`}>Tanggal Registrasi</label>
                                        <p className={`text-base sm:text-lg font-bold px-3 sm:px-4 py-2 sm:py-3 rounded-lg ${darkMode
                                            ? 'text-amber-400 bg-neutral-900'
                                            : 'text-slate-900 bg-slate-50'
                                            }`}>
                                            {formatDate(player.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            <a
                                href="/player/scoring"
                                className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-4 sm:py-5 rounded-xl font-bold text-base sm:text-xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] ${darkMode
                                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                        : 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white'
                                    }`}
                            >
                                <svg className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Mulai Scoring
                            </a>

                            <button
                                onClick={() => window.print()}
                                className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg border-2 transition-all ${darkMode
                                        ? 'bg-neutral-800 hover:bg-neutral-700 text-amber-400 border-amber-600 hover:border-amber-500'
                                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-400'
                                    }`}
                            >
                                <svg className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Cetak Data
                            </button>
                        </div>

                        {/* Info Alert */}
                        <div className={`mt-6 p-4 border-2 rounded-xl transition-colors duration-300 ${darkMode
                            ? 'bg-amber-900/20 border-amber-600'
                            : 'bg-blue-50 border-blue-200'
                            }`}>
                            <div className="flex gap-3">
                                <svg className={`w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 ${darkMode ? 'text-amber-500' : 'text-blue-600'
                                    }`} fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                <div className={`text-xs sm:text-sm flex-1 ${darkMode ? 'text-amber-200' : 'text-blue-800'
                                    }`}>
                                    <p className="font-semibold mb-1">Penting:</p>
                                    <p>Pastikan data Anda sudah benar. Jika ada kesalahan, silakan hubungi panitia untuk pembaruan data.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className={`mt-8 sm:mt-12 py-6 text-center text-xs sm:text-sm transition-colors duration-300 ${darkMode ? 'text-gray-500' : 'text-slate-600'
                    }`}>
                    <p>Copyright 2025 © Tahura Archery Huntventure</p>
                </div>
            </div>
        </>
    );
}