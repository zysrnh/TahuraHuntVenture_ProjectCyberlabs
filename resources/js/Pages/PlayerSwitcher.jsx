import { useState, useEffect } from "react";
import { router } from "@inertiajs/react";
import axios from "axios";

export default function PlayerSwitcher({ currentPlayer, darkMode = false, onPlayerChange }) {
    const [players, setPlayers] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [addCode, setAddCode] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [addError, setAddError] = useState("");

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // ✅ Load players from SESSION
    useEffect(() => {
        if (window.sessionPlayers) {
            setPlayers(window.sessionPlayers);
        } else {
            fetchSessionPlayers();
        }
    }, []);

    // Fetch players from server session
    const fetchSessionPlayers = async () => {
        try {
            const response = await axios.get('/player/session-players');
            if (response.data.success) {
                setPlayers(response.data.players);
            }
        } catch (error) {
            console.error('Error fetching session players:', error);
        }
    };

    // ✅ FIX: Tambahkan fungsi savePlayers untuk sync dengan backend
    const savePlayers = async (updatedPlayers) => {
        setPlayers(updatedPlayers);
        // Refresh dari server untuk ensure consistency
        await fetchSessionPlayers();
    };

    // 🔥 FUNGSI BARU: Cek apakah player punya score
    const hasPlayerScores = (playerId) => {
        const storageKey = `temp_scores_player_${playerId}`;
        const savedData = localStorage.getItem(storageKey);
        if (!savedData) return false;
        
        try {
            const parsed = JSON.parse(savedData);
            // Cek apakah ada arrow yang terisi
            if (parsed.scores && Array.isArray(parsed.scores)) {
                return parsed.scores.some(end => 
                    end.arrows && end.arrows.some(arrow => arrow !== null)
                );
            }
        } catch (error) {
            return false;
        }
        return false;
    };

    // 🔥 FUNGSI BARU: Get total score untuk player
    const getPlayerTotalScore = (playerId) => {
        const storageKey = `temp_scores_player_${playerId}`;
        const savedData = localStorage.getItem(storageKey);
        if (!savedData) return 0;
        
        try {
            const parsed = JSON.parse(savedData);
            if (parsed.scores && Array.isArray(parsed.scores)) {
                const lastEnd = parsed.scores[parsed.scores.length - 1];
                return lastEnd?.running_total || 0;
            }
        } catch (error) {
            return 0;
        }
        return 0;
    };

    // Handle switch player
    const handleSwitchPlayer = async (player) => {
        if (player.id === currentPlayer?.id) {
            setShowDropdown(false);
            return;
        }

        try {
            const response = await axios.post('/player/switch', {
                player_id: player.id
            }, {
                headers: { 'X-CSRF-TOKEN': csrfToken }
            });

            if (response.data.success) {
                setShowDropdown(false);
                
                // ✅ PENTING: Pass FULL player data dari response backend
                const updatedPlayer = response.data.player;
                
                if (onPlayerChange) {
                    // Trigger callback untuk load score player baru
                    onPlayerChange(updatedPlayer);
                } else {
                    // Fallback: reload jika tidak ada callback
                    window.location.reload();
                }
            }
        } catch (error) {
            console.error('Error switching player:', error);
            alert('Gagal mengganti pemain. Silakan coba lagi.');
        }
    };

    // Handle add player
    const handleAddPlayer = async () => {
        if (!addCode || addCode.length !== 6) {
            setAddError('Kode harus 6 karakter');
            return;
        }

        if (players.some(p => p.unique_code === addCode.toUpperCase())) {
            setAddError('Pemain sudah ditambahkan');
            return;
        }

        if (players.length >= 5) {
            setAddError('Maksimal 5 pemain');
            return;
        }

        setIsAdding(true);
        setAddError('');

        try {
            const response = await axios.post('/player/add-to-session', {
                unique_code: addCode.toUpperCase()
            }, {
                headers: { 'X-CSRF-TOKEN': csrfToken }
            });

            if (response.data.success) {
                const newPlayer = response.data.player;
                
                setShowAddModal(false);
                setAddCode('');
                
                // Refresh players list
                await fetchSessionPlayers();
                
                // Auto switch to new player
                await handleSwitchPlayer(newPlayer);
            }
        } catch (error) {
            if (error.response?.data?.message) {
                setAddError(error.response.data.message);
            } else {
                setAddError('Gagal menambahkan pemain');
            }
        } finally {
            setIsAdding(false);
        }
    };

    // Handle remove player
    const handleRemovePlayer = async (playerToRemove) => {
        // 🔥 MODIFIKASI: Cek apakah player punya score
        const hasScores = hasPlayerScores(playerToRemove.id);
        const totalScore = getPlayerTotalScore(playerToRemove.id);
        
        let confirmMessage = `Hapus ${playerToRemove.name} dari daftar?`;
        if (hasScores) {
            confirmMessage = `⚠️ PERHATIAN!\n\n${playerToRemove.name} memiliki score yang belum disimpan (Total: ${totalScore}).\n\nApakah Anda yakin ingin menghapus pemain ini?\nScore yang belum disimpan akan HILANG PERMANEN!`;
        }
        
        if (!confirm(confirmMessage)) {
            return;
        }

        try {
            const response = await axios.post('/player/remove-from-session', {
                player_id: playerToRemove.id
            }, {
                headers: { 'X-CSRF-TOKEN': csrfToken }
            });

            if (response.data.success) {
                // 🔥 TAMBAHAN: Hapus juga data score player dari localStorage
                localStorage.removeItem(`temp_scores_player_${playerToRemove.id}`);
                
                // Refresh players list
                await fetchSessionPlayers();
                
                // If removing current player and no players left, logout
                if (playerToRemove.id === currentPlayer?.id) {
                    if (response.data.remaining_players === 0) {
                        router.post('/player/logout');
                    } else {
                        window.location.reload();
                    }
                }
            }
        } catch (error) {
            console.error('Error removing player:', error);
            alert('Gagal menghapus pemain.');
        }
    };

    if (players.length === 0) {
        return null;
    }

    return (
        <>
            {/* Player Switcher Button */}
            <div className="relative">
                <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                        darkMode 
                            ? 'bg-neutral-800 hover:bg-neutral-700 text-amber-400 border border-neutral-700'
                            : 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300'
                    }`}
                >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs ${
                        darkMode ? 'bg-amber-600' : 'bg-green-600'
                    }`}>
                        {currentPlayer?.name?.charAt(0) || '?'}
                    </div>
                    <div className="hidden sm:block text-left">
                        <div className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {players.length} Pemain
                        </div>
                        <div className="text-sm font-bold truncate max-w-[120px]">
                            {currentPlayer?.name || 'Unknown'}
                        </div>
                    </div>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {/* Dropdown Menu */}
                {showDropdown && (
                    <>
                        <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setShowDropdown(false)}
                        />
                        
                        <div className={`absolute right-0 mt-2 w-72 rounded-xl shadow-2xl z-50 ${
                            darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                        }`}>
                            <div className={`px-4 py-3 border-b ${darkMode ? 'border-neutral-700' : 'border-gray-200'}`}>
                                <div className={`text-xs font-semibold uppercase tracking-wide ${
                                    darkMode ? 'text-gray-500' : 'text-gray-500'
                                }`}>
                                    Daftar Pemain ({players.length}/5)
                                </div>
                            </div>

                            <div className="max-h-64 overflow-y-auto">
                                {players.map((player) => {
                                    // 🔥 TAMBAHAN: Cek apakah player ini punya score tersimpan
                                    const hasScores = hasPlayerScores(player.id);
                                    const totalScore = getPlayerTotalScore(player.id);
                                    
                                    return (
                                        <div
                                            key={player.id}
                                            className={`px-4 py-3 flex items-center justify-between border-b transition-colors ${
                                                darkMode ? 'border-neutral-700 hover:bg-neutral-700' : 'border-gray-100 hover:bg-gray-50'
                                            } ${player.id === currentPlayer?.id ? (darkMode ? 'bg-neutral-700' : 'bg-gray-50') : ''}`}
                                        >
                                            <div
                                                onClick={() => handleSwitchPlayer(player)}
                                                className="flex-1 flex items-center gap-3 cursor-pointer"
                                            >
                                                <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                                                    darkMode ? 'bg-amber-600' : 'bg-green-600'
                                                }`}>
                                                    {player.name.charAt(0)}
                                                    {/* 🔥 BADGE: Indicator ada score */}
                                                    {hasScores && (
                                                        <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-xs ${
                                                            darkMode ? 'bg-yellow-500 text-black' : 'bg-green-500 text-white'
                                                        }`}>
                                                            ✓
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className={`font-bold truncate ${
                                                        darkMode ? 'text-amber-400' : 'text-gray-900'
                                                    }`}>
                                                        {player.name}
                                                    </div>
                                                    <div className={`text-xs truncate flex items-center gap-1.5 ${
                                                        darkMode ? 'text-gray-500' : 'text-gray-500'
                                                    }`}>
                                                        <span>{player.unique_code} • {player.club || 'No Club'}</span>
                                                        {/* 🔥 SCORE INDICATOR */}
                                                        {hasScores && (
                                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold ${
                                                                darkMode ? 'bg-amber-900/40 text-amber-300' : 'bg-green-100 text-green-700'
                                                            }`}>
                                                                📊 {totalScore}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            {player.id === currentPlayer?.id && (
                                                <div className={`text-xs font-bold px-2 py-1 rounded ${
                                                    darkMode ? 'bg-amber-600 text-black' : 'bg-green-100 text-green-700'
                                                }`}>
                                                    Aktif
                                                </div>
                                            )}
                                            {player.id !== currentPlayer?.id && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleRemovePlayer(player);
                                                    }}
                                                    className="p-2 rounded-lg hover:bg-red-100 text-red-500 transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {players.length < 5 && (
                                <div className="p-3">
                                    <button
                                        onClick={() => {
                                            setShowDropdown(false);
                                            setShowAddModal(true);
                                        }}
                                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                                            darkMode 
                                                ? 'bg-amber-600 hover:bg-amber-700 text-black'
                                                : 'bg-green-600 hover:bg-green-700 text-white'
                                        }`}
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                        </svg>
                                        Tambah Pemain
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Add Player Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className={`rounded-2xl shadow-2xl max-w-md w-full p-6 ${
                        darkMode ? 'bg-neutral-800' : 'bg-white'
                    }`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                darkMode ? 'bg-amber-600/20' : 'bg-green-100'
                            }`}>
                                <svg className={`w-6 h-6 ${darkMode ? 'text-amber-400' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className={`text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                    Tambah Pemain
                                </h3>
                                <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                    Masukkan kode unik pemain
                                </p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className={`block text-sm font-semibold mb-2 ${
                                darkMode ? 'text-gray-400' : 'text-gray-700'
                            }`}>
                                Kode Unik (6 Karakter)
                            </label>
                            <input
                                type="text"
                                value={addCode}
                                onChange={(e) => {
                                    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                                    if (value.length <= 6) {
                                        setAddCode(value);
                                        setAddError('');
                                    }
                                }}
                                placeholder="ABC123"
                                maxLength={6}
                                className={`w-full px-4 py-3 text-xl font-bold text-center tracking-widest border-2 rounded-xl uppercase transition-colors ${
                                    addError
                                        ? 'border-red-400 bg-red-50'
                                        : darkMode
                                            ? 'bg-neutral-900 border-neutral-700 text-amber-400 focus:border-amber-600'
                                            : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                                }`}
                                autoFocus
                            />
                            
                            <div className="mt-2 flex items-center justify-center gap-2">
                                {[...Array(6)].map((_, i) => (
                                    <div 
                                        key={i}
                                        className={`w-2 h-2 rounded-full transition-all ${
                                            i < addCode.length 
                                                ? darkMode ? 'bg-amber-500 scale-110' : 'bg-green-500 scale-110'
                                                : darkMode ? 'bg-neutral-700' : 'bg-gray-300'
                                        }`}
                                    />
                                ))}
                            </div>

                            {addError && (
                                <p className="mt-3 text-sm text-red-600 flex items-center gap-2 justify-center">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {addError}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setAddCode('');
                                    setAddError('');
                                }}
                                disabled={isAdding}
                                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all ${
                                    darkMode 
                                        ? 'bg-neutral-700 hover:bg-neutral-600 text-gray-300'
                                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                                }`}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleAddPlayer}
                                disabled={isAdding || addCode.length !== 6}
                                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                                    darkMode 
                                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
                                }`}
                            >
                                {isAdding ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Menambah...
                                    </span>
                                ) : 'Tambah'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}