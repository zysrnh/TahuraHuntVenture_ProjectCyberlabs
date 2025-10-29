import { Head } from "@inertiajs/react";
import { useState, useEffect } from "react";
import axios from "axios";

export default function PlayerScoring({ player, round_name = "Qualification Round" }) {
    // Initialize scores with 12 ends for indoor archery (24 arrows total)
    const defaultScores = Array.from({ length: 12 }, (_, i) => ({
        end_number: i + 1,
        arrows: [null, null],
        end_total: 0,
        running_total: 0,
    }));

    const [scores, setScores] = useState(defaultScores);
    const [currentEnd, setCurrentEnd] = useState(1);
    const [showMenu, setShowMenu] = useState(false);
    const [isSavingFinal, setIsSavingFinal] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [roundName, setRoundName] = useState('');
    const [currentRoundName, setCurrentRoundName] = useState('');
    const [showStartNewModal, setShowStartNewModal] = useState(false);
    const [newRoundName, setNewRoundName] = useState('');

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // Load round name from localStorage on mount
    useEffect(() => {
        const savedRoundName = localStorage.getItem('current_round_name');
        if (savedRoundName) {
            setCurrentRoundName(savedRoundName);
        } else {
            setCurrentRoundName('Qualification Round');
        }
    }, []);

    // Get current end data
    const currentEndData = scores.find(s => s.end_number === currentEnd);
    const currentArrowIndex = currentEndData?.arrows.filter(a => a !== null).length || 0;
    const grandTotal = scores[scores.length - 1]?.running_total || 0;

    // Save to localStorage for persistence
    useEffect(() => {
        localStorage.setItem('temp_scores', JSON.stringify(scores));
    }, [scores]);

    // Load from localStorage on mount
    useEffect(() => {
        const savedScores = localStorage.getItem('temp_scores');
        if (savedScores) {
            try {
                const parsed = JSON.parse(savedScores);
                if (parsed && parsed.length === 12) {
                    setScores(parsed);
                    
                    // Set current end to the first incomplete end
                    const firstIncompleteEnd = parsed.find(end => 
                        end.arrows.some(arrow => arrow === null)
                    );
                    if (firstIncompleteEnd) {
                        setCurrentEnd(firstIncompleteEnd.end_number);
                    }
                }
            } catch (e) {
                console.error('Error loading saved scores:', e);
            }
        }
    }, []);

    // Calculate score value
    const getScoreValue = (value) => {
        if (value === 'X' || value === '10') return 10;
        if (value === 'M') return 0;
        return parseInt(value) || 0;
    };

    // Recalculate all totals
    const recalculateTotals = (scoresArray) => {
        let runningTotal = 0;
        scoresArray.forEach(end => {
            const endTotal = end.arrows.reduce((sum, arrow) => {
                return sum + getScoreValue(arrow);
            }, 0);
            end.end_total = endTotal;
            runningTotal += endTotal;
            end.running_total = runningTotal;
        });
        return scoresArray;
    };

    // Handle score input (TEMPORARY SAVE - not to database yet)
    const handleScoreInput = (value) => {
        if (currentArrowIndex >= 2) {
            alert('End ini sudah lengkap (2 arrows). Pindah ke end berikutnya.');
            return;
        }

        // Update scores locally
        const newScores = [...scores];
        const endIndex = newScores.findIndex(s => s.end_number === currentEnd);
        
        if (endIndex !== -1) {
            // Add arrow to current end
            newScores[endIndex].arrows[currentArrowIndex] = value;
            
            // Recalculate all totals
            const updatedScores = recalculateTotals(newScores);
            setScores(updatedScores);

            // Auto pindah ke end berikutnya kalau sudah 2 arrows
            if (currentArrowIndex + 1 >= 2 && currentEnd < 12) {
                setTimeout(() => {
                    setCurrentEnd(currentEnd + 1);
                }, 300);
            }
        }
    };

    // Handle delete arrow (undo last arrow in ANY end)
    const handleDeleteArrow = () => {
        // Find the last filled arrow across all ends
        let lastFilledEnd = null;
        let lastFilledArrowIndex = -1;

        for (let i = scores.length - 1; i >= 0; i--) {
            const end = scores[i];
            for (let j = end.arrows.length - 1; j >= 0; j--) {
                if (end.arrows[j] !== null) {
                    lastFilledEnd = end.end_number;
                    lastFilledArrowIndex = j;
                    break;
                }
            }
            if (lastFilledEnd !== null) break;
        }

        if (lastFilledEnd === null) {
            alert('Tidak ada arrow yang bisa dihapus.');
            return;
        }

        const newScores = [...scores];
        const endIndex = newScores.findIndex(s => s.end_number === lastFilledEnd);
        
        if (endIndex !== -1) {
            // Remove last arrow
            newScores[endIndex].arrows[lastFilledArrowIndex] = null;
            
            // Recalculate all totals
            const updatedScores = recalculateTotals(newScores);
            setScores(updatedScores);

            // Move to that end
            setCurrentEnd(lastFilledEnd);
        }
    };

    // Handle delete end (clear current end only)
    const handleDeleteEnd = () => {
        const endIndex = scores.findIndex(s => s.end_number === currentEnd);
        
        if (endIndex === -1) return;

        const hasArrows = scores[endIndex].arrows.some(arrow => arrow !== null);
        
        if (!hasArrows) {
            alert('End ini sudah kosong.');
            return;
        }

        if (!confirm(`Hapus semua arrow di End ${currentEnd}?`)) {
            return;
        }

        const newScores = [...scores];
        
        // Clear all arrows in current end
        newScores[endIndex].arrows = [null, null];
        
        // Recalculate all totals
        const updatedScores = recalculateTotals(newScores);
        setScores(updatedScores);
    };

    // Handle reset scoring (mulai dari awal)
    const handleResetScoring = () => {
        if (!confirm('Apakah Anda yakin ingin memulai scoring baru? Semua data yang belum disimpan akan hilang.')) {
            return;
        }

        // Clear localStorage
        localStorage.removeItem('temp_scores');
        
        // Reset to default scores
        setScores(defaultScores);
        setCurrentEnd(1);
        setShowResetModal(false);
        
        alert('Scoring telah direset. Anda dapat memulai dari awal.');
    };

    // Handle save to database (FINAL SAVE)
    const handleSaveToHistory = async () => {
        // Check if all 24 arrows are completed
        const totalArrows = scores.reduce((sum, end) => {
            return sum + end.arrows.filter(a => a !== null).length;
        }, 0);

        if (totalArrows === 0) {
            alert('Belum ada score yang diinput. Silakan input score terlebih dahulu.');
            return;
        }

        if (totalArrows < 24) {
            if (!confirm(`Anda baru mengisi ${totalArrows}/24 arrow. Apakah yakin ingin menyimpan ke database sekarang?`)) {
                return;
            }
        }

        // Show modal to input round name
        setShowSaveModal(true);
    };

    // Handle confirm save with round name
   // Handle confirm save with round name
    const handleConfirmSave = async () => {
        if (!roundName.trim()) {
            alert('Silakan masukkan nama round terlebih dahulu.');
            return;
        }

        setIsSavingFinal(true);
        setShowSaveModal(false);
        
        try {
            // ✅ TAMBAH: Generate timestamp sekarang (waktu save)
            const now = new Date();
            const timestamp = now.toISOString(); // Format: 2025-10-27T10:30:45.123Z
            
            // Tambahkan timestamp ke setiap score
            const scoresWithTimestamp = scores.map(end => ({
                ...end,
                saved_at: timestamp, // Timestamp waktu save
            }));

            // Save to database - semua data sekaligus dengan timestamp realtime
            const response = await axios.post('/player/score/save-to-history', {
                round_name: roundName.trim(),
                scores: scoresWithTimestamp,
                total_score: grandTotal,
                saved_at: timestamp, // Timestamp untuk record utama
            }, {
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                }
            });

            if (response.data.success) {
                // Clear localStorage after successful save
                localStorage.removeItem('temp_scores');
                
                alert('Score berhasil disimpan ke database!');
                window.location.href = '/player/history';
            }
        } catch (error) {
            console.error('Error saving to database:', error);
            alert('Gagal menyimpan score. Silakan coba lagi.');
        } finally {
            setIsSavingFinal(false);
            setRoundName('');
        }
    };
    // Score button configurations
    const scoreButtons = [
        { value: 'X', color: 'bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 text-black font-black' },
        { value: '10', color: 'bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 text-black font-black' },
        { value: '9', color: 'bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 text-black font-black' },
        { value: '8', color: 'bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-black' },
        { value: '7', color: 'bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-black' },
        { value: '6', color: 'bg-cyan-400 hover:bg-cyan-500 active:bg-cyan-600 text-black font-black' },
        { value: '5', color: 'bg-cyan-500 hover:bg-cyan-600 active:bg-cyan-700 text-white font-black' },
        { value: '4', color: 'bg-gray-800 hover:bg-gray-900 active:bg-black text-white font-black' },
        { value: '3', color: 'bg-gray-800 hover:bg-gray-900 active:bg-black text-white font-black' },
        { value: '2', color: 'bg-gray-200 hover:bg-gray-300 active:bg-gray-400 text-gray-900 font-black' },
        { value: '1', color: 'bg-gray-200 hover:bg-gray-300 active:bg-gray-400 text-gray-900 font-black' },
        { value: 'M', color: 'bg-gray-400 hover:bg-gray-500 active:bg-gray-600 text-white font-black' },
    ];

    return (
        <>
            <Head title={`Scoring - ${player?.name || 'Player'}`} />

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
                            <div className="text-xs text-gray-400">[{player?.unique_code || '---'}] Scorekeeper</div>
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
                            <button
                                onClick={handleResetScoring}
                                className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors border-b border-gray-700 text-orange-400"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Mulai Scoring Baru</span>
                                </div>
                            </button>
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

                {/* Round Title */}
                <div className="bg-gray-600 text-white px-4 py-2.5 text-center font-semibold shadow">
                    {round_name}
                </div>

                {/* Player Info Bar */}
                <div className="bg-white border-b shadow-sm px-4 py-3">
                    <div className="flex items-center justify-between max-w-7xl mx-auto">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {currentEnd}
                            </div>
                            <div>
                                <div className="font-bold text-gray-900">{player?.name || 'Loading...'}</div>
                                <div className="text-xs text-gray-500">{player?.club || '-'}</div>
                            </div>
                        </div>
                        
                        <div className="text-right">
                            <div className="text-xs text-gray-500">Total</div>
                            <div className="text-2xl font-bold text-green-600">{grandTotal}</div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-auto">
                    {/* Scoring Table */}
                    <div className="bg-white shadow-sm mx-2 my-4 rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-10"></th>
                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">1</th>
                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">2</th>
                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">End</th>
                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-20">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scores.map((endData) => {
                                        const isCurrentEnd = currentEnd === endData.end_number;
                                        const endArrows = endData.arrows || [];
                                        
                                        return (
                                            <tr 
                                                key={endData.end_number}
                                                onClick={() => setCurrentEnd(endData.end_number)}
                                                className={`cursor-pointer transition-colors ${
                                                    isCurrentEnd ? 'bg-yellow-50' : 'hover:bg-gray-50'
                                                }`}
                                            >
                                                <td className="border border-gray-300 px-2 py-3 text-center font-bold text-gray-700">
                                                    {endData.end_number}
                                                </td>
                                                {[0, 1].map((arrowIdx) => {
                                                    const arrow = endArrows[arrowIdx];
                                                    const isCurrentArrow = isCurrentEnd && arrowIdx === currentArrowIndex;
                                                    
                                                    return (
                                                        <td 
                                                            key={arrowIdx}
                                                            className={`border border-gray-300 px-2 py-3 text-center font-bold text-lg transition-all ${
                                                                isCurrentArrow 
                                                                    ? 'bg-yellow-200 ring-2 ring-yellow-500 ring-inset' 
                                                                    : ''
                                                            }`}
                                                        >
                                                            {arrow === 'X' ? (
                                                                <span className="text-red-600 font-black text-xl">{arrow}</span>
                                                            ) : arrow === 'M' ? (
                                                                <span className="text-gray-400 font-bold">{arrow}</span>
                                                            ) : arrow === '10' ? (
                                                                <span className="text-blue-600 font-black">{arrow}</span>
                                                            ) : arrow ? (
                                                                <span className="text-gray-800">{arrow}</span>
                                                            ) : (
                                                                <span className="text-gray-300">-</span>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                                <td className="border border-gray-300 px-2 py-3 text-center font-bold text-base bg-gray-50">
                                                    {endData.end_total || 0}
                                                </td>
                                                <td className="border border-gray-300 px-2 py-3 text-center font-bold text-base bg-green-50 text-green-700">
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
                            {scores.map((endData) => (
                                <button
                                    key={endData.end_number}
                                    onClick={() => setCurrentEnd(endData.end_number)}
                                    className={`flex-shrink-0 px-4 py-2.5 rounded-lg font-bold transition-all text-sm ${
                                        currentEnd === endData.end_number
                                            ? 'bg-green-600 text-white shadow-lg scale-105'
                                            : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-green-500'
                                    }`}
                                >
                                    End {endData.end_number}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Score Input Keypad */}
                    <div className="px-4 pb-4">
                        <div className="bg-white rounded-lg shadow-lg p-4">
                            {/* Info Bar */}
                            <div className="flex items-center justify-between mb-4 pb-3 border-b">
                                <div>
                                    <div className="text-xs text-gray-500">Current End</div>
                                    <div className="text-xl font-bold text-gray-900">End {currentEnd}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500">Arrow</div>
                                    <div className="text-xl font-bold text-blue-600">{currentArrowIndex}/2</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500">End Total</div>
                                    <div className="text-xl font-bold text-green-600">
                                        {currentEndData?.end_total || 0}
                                    </div>
                                </div>
                            </div>

                            {/* Score Buttons Grid */}
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {scoreButtons.map((btn) => (
                                    <button
                                        key={btn.value}
                                        onClick={() => handleScoreInput(btn.value)}
                                        disabled={currentArrowIndex >= 2}
                                        className={`${btn.color} py-5 rounded-xl text-3xl shadow-lg active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed`}
                                    >
                                        {btn.value}
                                    </button>
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <button
                                    onClick={handleDeleteArrow}
                                    disabled={grandTotal === 0}
                                    className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white py-3.5 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    Undo Arrow
                                </button>

                                <button
                                    onClick={handleDeleteEnd}
                                    disabled={currentArrowIndex === 0}
                                    className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white py-3.5 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Clear End
                                </button>
                            </div>

                            {/* Save to Database Button */}
                            <button
                                onClick={handleSaveToHistory}
                                disabled={isSavingFinal || grandTotal === 0}
                                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isSavingFinal ? (
                                    <>
                                        <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <span>Menyimpan...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                        </svg>
                                        <span>Simpan ke Database</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Modal */}
            {showSaveModal && (
                <div className="fixed inset-0 z-[60] bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Simpan Score</h3>
                                <p className="text-sm text-gray-500">Masukkan nama round/session</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Nama Round <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={roundName}
                                onChange={(e) => setRoundName(e.target.value)}
                                placeholder="Contoh: Pagi Round 1, Sore Round 2"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none text-gray-900 font-medium"
                                autoFocus
                            />
                            <p className="mt-2 text-xs text-gray-500">
                                💡 Tips: Gunakan nama yang mudah diingat untuk membedakan setiap session
                            </p>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-3 mb-6">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Total Score:</span>
                                <span className="text-2xl font-black text-green-600">{grandTotal}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowSaveModal(false);
                                    setRoundName('');
                                }}
                                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleConfirmSave}
                                disabled={!roundName.trim() || isSavingFinal}
                                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSavingFinal ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}