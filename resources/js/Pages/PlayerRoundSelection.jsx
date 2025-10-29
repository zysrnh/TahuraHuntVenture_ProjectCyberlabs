import { Head } from "@inertiajs/react";
import { useState } from "react";

export default function PlayerRoundSelection({ player, availableRounds }) {
    const [showMenu, setShowMenu] = useState(false);

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // Default rounds jika tidak ada dari backend
    const rounds = availableRounds || [
        { id: 'qualification', name: 'Qualification Round', description: '36 arrows (6 ends × 6 arrows)', icon: '🎯' },
        { id: 'elimination', name: 'Elimination Round', description: '15 arrows (3 sets × 5 arrows)', icon: '⚔️' },
        { id: 'semifinal', name: 'Semi Final', description: '15 arrows (3 sets × 5 arrows)', icon: '🏆' },
        { id: 'final', name: 'Final Round', description: '15 arrows (3 sets × 5 arrows)', icon: '👑' },
    ];

    const handleSelectRound = (roundName) => {
        // Redirect ke scoring page dengan parameter round
        window.location.href = `/player/scoring?round=${encodeURIComponent(roundName)}`;
    };

    return (
        <>
            <Head title={`Pilih Round - ${player?.name || 'Player'}`} />

            <div className="min-h-screen bg-gray-50 flex flex-col">
                {/* Header */}
                <div className="bg-gray-800 text-white shadow-lg sticky top-0 z-50">
                    <div className="flex items-center justify-between px-4 py-3">
                        <button 
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        
                        <div className="flex-1 text-center">
                            <div className="text-xs text-gray-400">[{player?.unique_code || '---'}] Select Round</div>
                        </div>

                        <div className="w-10"></div>
                    </div>

                    {/* Dropdown Menu */}
                    {showMenu && (
                        <div className="absolute top-full left-0 right-0 bg-gray-800 border-t border-gray-700 shadow-xl z-50">
                            <a 
                                href="/player/profile"
                                className="block px-4 py-3 hover:bg-gray-700 transition-colors border-b border-gray-700"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span>Lihat Profil</span>
                                </div>
                            </a>
                            <a 
                                href="/player/history"
                                className="block px-4 py-3 hover:bg-gray-700 transition-colors border-b border-gray-700"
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
                                    className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors text-red-400"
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

                {/* Player Info Bar */}
                <div className="bg-white border-b shadow-sm px-4 py-3">
                    <div className="flex items-center justify-between max-w-7xl mx-auto">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                                {player?.name?.charAt(0) || 'P'}
                            </div>
                            <div>
                                <div className="font-bold text-gray-900">{player?.name || 'Loading...'}</div>
                                <div className="text-xs text-gray-500">{player?.club || '-'}</div>
                            </div>
                        </div>
                        
                        <div className="text-right">
                            <div className="text-xs text-gray-500">Category</div>
                            <div className="text-sm font-bold text-gray-700">{player?.bow_category_label || '-'}</div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-4">
                    <div className="max-w-4xl mx-auto">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Pilih Round</h1>
                            <p className="text-gray-600">Pilih round yang ingin Anda scoring</p>
                        </div>

                        {/* Round Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {rounds.map((round) => (
                                <button
                                    key={round.id}
                                    onClick={() => handleSelectRound(round.name)}
                                    className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all p-6 text-left border-2 border-transparent hover:border-green-500 active:scale-95"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="text-5xl">{round.icon}</div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-900 mb-2">{round.name}</h3>
                                            <p className="text-sm text-gray-600 mb-3">{round.description}</p>
                                            <div className="flex items-center gap-2 text-green-600 font-semibold">
                                                <span>Mulai Scoring</span>
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Info Alert */}
                        <div className="mt-8 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                            <div className="flex gap-3">
                                <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                <div className="text-sm text-blue-800">
                                    <p className="font-semibold mb-1">Informasi:</p>
                                    <p>Pilih round yang sesuai dengan jadwal pertandingan Anda. Pastikan Anda memilih round yang benar sebelum memulai scoring.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}