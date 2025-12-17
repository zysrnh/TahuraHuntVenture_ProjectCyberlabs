import { Head } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function PlayerHistory({ player, history }) {
    const [selectedRound, setSelectedRound] = useState(null);
    const [detailData, setDetailData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [currentEnd, setCurrentEnd] = useState(1);
    const [darkMode, setDarkMode] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // Load theme preference
    useEffect(() => {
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

    // Fetch detail score for selected round
    const fetchDetailScore = async (roundName) => {
        console.log('Fetching detail for:', roundName);
        setIsLoading(true);
        setSelectedRound(roundName);
        
        try {
            const response = await fetch(`/player/score/detail?round=${encodeURIComponent(roundName)}`, {
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                }
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log('Data received:', result);
                
                if (result.success) {
                    setDetailData(result);
                    setCurrentEnd(1);
                } else {
                    alert(result.message || 'Gagal memuat detail score');
                    closeDetail();
                }
            } else {
                alert('Gagal memuat detail score - Status: ' + response.status);
                closeDetail();
            }
        } catch (error) {
            console.error('Error fetching detail:', error);
            alert('Gagal memuat detail score: ' + error.message);
            closeDetail();
        } finally {
            setIsLoading(false);
        }
    };

    // Close detail modal
    const closeDetail = () => {
        setSelectedRound(null);
        setDetailData(null);
        setCurrentEnd(1);
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get current end data for detail view
    const currentEndData = detailData?.scores?.find(s => s.end_number === currentEnd);
    const grandTotal = detailData?.total_score || 0;

    return (
        <>
            <Head title="Riwayat Score" />

            <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-neutral-900' : 'bg-gray-50'}`}>
                {/* Header */}
                <div className={`shadow-lg sticky top-0 z-40 transition-colors duration-300 ${darkMode ? 'bg-neutral-900 border-b border-neutral-800' : 'bg-slate-800'}`}>
                    <div className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                            
                            <div className="flex-1">
                                <h1 className={`text-base sm:text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-white'}`}>
                                    Riwayat Score
                                </h1>
                                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                    {player?.name} • [{player?.unique_code}]
                                </p>
                            </div>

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
                    </div>

                    {/* Dropdown Menu */}
                    {showMenu && (
                        <div className={`border-t shadow-xl ${darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-slate-800 border-slate-700'}`}>
                            <a 
                                href="/player/profile"
                                className="block px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-white"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span>Lihat Profil</span>
                                </div>
                            </a>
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

                {/* History List */}
                <div className="p-4 pb-20">
                    {!history || history.length === 0 ? (
                        <div className={`rounded-xl p-6 sm:p-8 text-center shadow-sm border transition-colors duration-300 ${
                            darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'
                        }`}>
                            <div className={`w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                                darkMode ? 'bg-neutral-900' : 'bg-gray-100'
                            }`}>
                                <svg className={`w-6 h-6 sm:w-8 sm:h-8 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <p className={`font-semibold mb-2 text-sm sm:text-base ${darkMode ? 'text-amber-400' : 'text-gray-700'}`}>
                                Belum ada riwayat score
                            </p>
                            <p className={`text-xs sm:text-sm mb-4 sm:mb-6 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                Mulai scoring untuk melihat riwayat
                            </p>
                            <a 
                                href="/player/scoring"
                                className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold shadow-lg transition-all text-sm sm:text-base ${
                                    darkMode 
                                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                        : 'bg-green-600 hover:bg-green-700 text-white'
                                }`}
                            >
                                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Mulai Scoring
                            </a>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {history.map((item, index) => (
                                <div 
                                    key={index}
                                    className={`rounded-xl shadow-sm overflow-hidden border transition-all duration-300 ${
                                        darkMode 
                                            ? 'bg-neutral-800 border-neutral-700 hover:shadow-lg'
                                            : 'bg-white border-gray-200 hover:shadow-md'
                                    }`}
                                >
                                    <div className="p-4">
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md flex-shrink-0 ${
                                                darkMode 
                                                    ? 'bg-gradient-to-br from-amber-600 to-yellow-600'
                                                    : 'bg-gradient-to-br from-green-500 to-emerald-600'
                                            }`}>
                                                <span className="text-sm sm:text-base">#{index + 1}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className={`font-bold text-sm sm:text-base mb-1 ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                                    {item.round_name}
                                                </h3>
                                                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    {formatDate(item.date)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className={`flex items-center justify-between mb-3 p-3 rounded-lg ${
                                            darkMode ? 'bg-neutral-900' : 'bg-gray-50'
                                        }`}>
                                            <span className={`text-xs sm:text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                                Total Score
                                            </span>
                                            <span className={`text-2xl sm:text-3xl font-black ${
                                                darkMode ? 'text-amber-400' : 'text-green-600'
                                            }`}>
                                                {item.total_score}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                fetchDetailScore(item.round_name);
                                            }}
                                            className={`w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-lg font-semibold transition-all active:scale-95 text-sm sm:text-base ${
                                                darkMode 
                                                    ? 'bg-neutral-700 hover:bg-neutral-600 text-white'
                                                    : 'bg-gray-800 hover:bg-gray-900 text-white'
                                            }`}
                                        >
                                            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            Lihat Detail Score
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Detail Modal */}
                {selectedRound && (
                    <div 
                        className="fixed inset-0 z-50 bg-black bg-opacity-50 overflow-y-auto"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                closeDetail();
                            }
                        }}
                    >
                        <div 
                            className={`min-h-screen flex flex-col w-full transition-colors duration-300 ${darkMode ? 'bg-neutral-900' : 'bg-gray-50'}`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className={`shadow-lg sticky top-0 z-50 transition-colors duration-300 ${darkMode ? 'bg-neutral-900 border-b border-neutral-800' : 'bg-slate-800'}`}>
                                <div className="flex items-center justify-between px-4 py-3">
                                    <button 
                                        type="button"
                                        onClick={closeDetail}
                                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                    
                                    <div className="flex-1 text-center">
                                        <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                            [{player?.unique_code}] Detail Score
                                        </div>
                                    </div>

                                    <div className="w-10"></div>
                                </div>
                            </div>

                            {/* Round Title */}
                            <div className={`px-4 py-2.5 text-center font-semibold shadow transition-colors duration-300 ${
                                darkMode ? 'bg-neutral-800 text-amber-400' : 'bg-gray-600 text-white'
                            }`}>
                                {selectedRound}
                            </div>

                            {/* Player Info */}
                            <div className={`border-b shadow-sm px-4 py-3 transition-colors duration-300 ${
                                darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'
                            }`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                                            darkMode ? 'bg-amber-600' : 'bg-green-500'
                                        }`}>
                                            {currentEnd}
                                        </div>
                                        <div>
                                            <div className={`font-bold text-sm sm:text-base ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                                {player?.name}
                                            </div>
                                            <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                {player?.club || '-'}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="text-right">
                                        <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Total</div>
                                        <div className={`text-xl sm:text-2xl font-bold ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                            {grandTotal}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content */}
                            {isLoading ? (
                                <div className="flex-1 flex items-center justify-center py-20">
                                    <div className="text-center">
                                        <svg className={`animate-spin h-10 w-10 mx-auto mb-3 ${darkMode ? 'text-amber-600' : 'text-green-600'}`} viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <p className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Memuat data...</p>
                                    </div>
                                </div>
                            ) : detailData ? (
                                <div className="pb-6">
                                    {/* Scoring Table */}
                                    <div className={`shadow-sm mx-2 my-4 rounded-lg overflow-hidden transition-colors duration-300 ${
                                        darkMode ? 'bg-neutral-800' : 'bg-white'
                                    }`}>
                                        <div className="overflow-x-auto">
                                            <table className="w-full border-collapse">
                                                <thead className={`sticky top-0 ${darkMode ? 'bg-neutral-900' : 'bg-gray-100'}`}>
                                                    <tr>
                                                        <th className={`border px-2 py-2 text-xs font-bold w-10 ${
                                                            darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                        }`}></th>
                                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${
                                                            darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                        }`}>1</th>
                                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${
                                                            darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                        }`}>2</th>
                                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${
                                                            darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                        }`}>End</th>
                                                        <th className={`border px-2 py-2 text-xs font-bold w-20 ${
                                                            darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                        }`}>Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {detailData.scores && detailData.scores.map((endData) => {
                                                        const isCurrentEnd = currentEnd === endData.end_number;
                                                        const endArrows = endData.arrows || [];
                                                        
                                                        return (
                                                            <tr 
                                                                key={endData.end_number}
                                                                onClick={() => setCurrentEnd(endData.end_number)}
                                                                className={`cursor-pointer transition-colors ${
                                                                    isCurrentEnd 
                                                                        ? darkMode ? 'bg-amber-900/30' : 'bg-yellow-50'
                                                                        : darkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-50'
                                                                }`}
                                                            >
                                                                <td className={`border px-2 py-3 text-center font-bold ${
                                                                    darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'
                                                                }`}>
                                                                    {endData.end_number}
                                                                </td>
                                                                {[0, 1].map((arrowIdx) => {
                                                                    const arrow = endArrows[arrowIdx];
                                                                    const isCurrentArrow = isCurrentEnd && arrow !== null && arrow !== undefined;
                                                                    
                                                                    return (
                                                                        <td 
                                                                            key={arrowIdx}
                                                                            className={`border px-2 py-3 text-center font-bold text-lg transition-all ${
                                                                                darkMode ? 'border-neutral-700' : 'border-gray-300'
                                                                            } ${
                                                                                isCurrentArrow 
                                                                                    ? darkMode 
                                                                                        ? 'bg-amber-600' 
                                                                                        : 'bg-yellow-200'
                                                                                    : ''
                                                                            }`}
                                                                        >
                                                                            {arrow === 'X' ? (
                                                                                <span className={`font-black text-xl ${darkMode ? 'text-amber-400' : 'text-red-600'}`}>{arrow}</span>
                                                                            ) : arrow === 'M' ? (
                                                                                <span className="text-gray-400 font-bold">{arrow}</span>
                                                                            ) : arrow === '10' ? (
                                                                                <span className={`font-black ${darkMode ? 'text-amber-400' : 'text-blue-600'}`}>{arrow}</span>
                                                                            ) : arrow ? (
                                                                                <span className={darkMode ? 'text-gray-300' : 'text-gray-800'}>{arrow}</span>
                                                                            ) : (
                                                                                <span className="text-gray-500">-</span>
                                                                            )}
                                                                        </td>
                                                                    );
                                                                })}
                                                                <td className={`border px-2 py-3 text-center font-bold text-base ${
                                                                    darkMode ? 'border-neutral-700 bg-neutral-900 text-gray-300' : 'border-gray-300 bg-gray-50'
                                                                }`}>
                                                                    {endData.end_total || 0}
                                                                </td>
                                                                <td className={`border px-2 py-3 text-center font-bold text-base ${
                                                                    darkMode ? 'border-neutral-700 bg-amber-900/30 text-amber-400' : 'border-gray-300 bg-green-50 text-green-700'
                                                                }`}>
                                                                    {endData.running_total || 0}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* End Selector */}
                                    <div className="px-4 mb-4">
                                        <div className="flex gap-2 overflow-x-auto pb-2">
                                            {detailData.scores && detailData.scores.map((endData) => (
                                                <button
                                                    key={endData.end_number}
                                                    onClick={() => setCurrentEnd(endData.end_number)}
                                                    className={`flex-shrink-0 px-4 py-2.5 rounded-lg font-bold transition-all text-sm ${
                                                        currentEnd === endData.end_number
                                                            ? darkMode 
                                                                ? 'bg-amber-600 text-black shadow-lg scale-105'
                                                                : 'bg-green-600 text-white shadow-lg scale-105'
                                                            : darkMode
                                                                ? 'bg-neutral-800 text-gray-300 border-2 border-neutral-700 hover:border-amber-600'
                                                                : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-green-500'
                                                    }`}
                                                >
                                                    End {endData.end_number}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex items-center justify-center py-20">
                                    <div className="text-center">
                                        <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                                            darkMode ? 'bg-neutral-800' : 'bg-gray-200'
                                        }`}>
                                            <svg className={`w-8 h-8 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <p className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                            Data tidak tersedia
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}