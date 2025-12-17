import { Head, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import PlayerSwitcher from "./PlayerSwitcher";
import axios from "axios";

export default function PlayerScoring({
    player: initialPlayer,  // ✅ Rename untuk tracking
    round_name = "Qualification Round",
    session_players = [],
    active_player_id
}) {
    // Initialize scores with 12 ends for indoor archery (24 arrows total)
    const defaultScores = Array.from({ length: 12 }, (_, i) => ({
        end_number: i + 1,
        arrows: [null, null],
        end_total: 0,
        running_total: 0,
    }));

    // ✅ TAMBAHAN: Local state untuk track current player
    const [player, setPlayer] = useState(initialPlayer);
    const [scores, setScores] = useState(defaultScores);
    const [currentEnd, setCurrentEnd] = useState(1);
    const [darkMode, setDarkMode] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [isSavingFinal, setIsSavingFinal] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [roundName, setRoundName] = useState('');
    // ✅ TAMBAH STATE TIMER (tambahkan setelah state lainnya)
const [endStartTime, setEndStartTime] = useState(null);
const [endTimers, setEndTimers] = useState({}); 
const [currentTimer, setCurrentTimer] = useState(0);
const [isTimerRunning, setIsTimerRunning] = useState(false); // ✅ TAMBAH INI
    // ✅ TAMBAH HELPER FUNCTION (sebelum return statement)
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    // 🔥 FUNGSI BARU: Get localStorage key per player
    const getStorageKey = (playerId) => {
        return `temp_scores_player_${playerId}`;
    };

    // 🔥 FUNGSI BARU: Save scores untuk player tertentu
    const saveScoresToStorage = (playerId, scoresData, endNumber) => {
    try {
    let finalEndTimers = { ...endTimers };
    
    if (isTimerRunning && endStartTime) {
        const finalSeconds = Math.floor((Date.now() - endStartTime) / 1000);
        finalEndTimers[endNumber] = {
            seconds: finalSeconds,
            startedAt: endStartTime,
            finishedAt: Date.now()
        };
        console.log(`⏱️ Finalized running timer for End ${endNumber}: ${finalSeconds}s`);
    }
    
    localStorage.setItem(getStorageKey(playerId), JSON.stringify({
        scores: scoresData,
        lastUpdated: new Date().toISOString(),
        currentEnd: endNumber,
        endTimers: finalEndTimers,
        isTimerRunning: false
    }));
    
    console.log(`💾 Saved player ${playerId} - End ${endNumber}`);
} catch (error) {
    console.error('Error saving scores:', error);
}
};
    // 🔥 FUNGSI BARU: Load scores untuk player tertentu
const loadScoresFromStorage = (playerId) => {
    try {
        const savedData = localStorage.getItem(getStorageKey(playerId));
        if (savedData) {
            const parsed = JSON.parse(savedData);
            if (parsed.scores && parsed.scores.length === 12) {
                console.log(`✅ Scores loaded for player ${playerId}`);
                return {
                    scores: parsed.scores,
                    currentEnd: parsed.currentEnd || 1,
                    endTimers: parsed.endTimers || {}, // 🔥 TAMBAH INI
                    pausedTimer: parsed.pausedTimer || 0 // 🔥 TAMBAH INI
                };
            }
        }
    } catch (error) {
        console.error('Error loading scores:', error);
    }
    return null;
};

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

    // ✅ TAMBAHAN: Sync dengan prop changes dari Inertia
    useEffect(() => {
        if (initialPlayer?.id && initialPlayer.id !== player?.id) {
            console.log('🔄 Inertia prop changed, updating player:', initialPlayer.id);
            setPlayer(initialPlayer);
        }
    }, [initialPlayer?.id]);

    /// 🔥 MODIFIKASI: Load scores saat component mount atau player berubah
    useEffect(() => {
    if (player?.id) {
        console.log('🔄 Player changed to:', player.id, player.name);

        const timer = setTimeout(() => {
            const savedData = loadScoresFromStorage(player.id);
            if (savedData) {
                console.log(`✅ Loaded scores for player ${player.id}:`, savedData);
                setScores(savedData.scores);
                setCurrentEnd(savedData.currentEnd);
                
                if (savedData.endTimers) {
                    setEndTimers(savedData.endTimers);
                    
                    // 🔥 LOAD timer untuk end aktif
                    const activeEndTimer = savedData.endTimers[savedData.currentEnd];
                    if (activeEndTimer && activeEndTimer.seconds) {
                        setCurrentTimer(activeEndTimer.seconds);
                        console.log(`⏸️ Loaded End ${savedData.currentEnd} Timer: ${activeEndTimer.seconds}s`);
                    } else {
                        setCurrentTimer(0);
                        console.log(`⏸️ End ${savedData.currentEnd} - Timer at 0`);
                    }
                } else {
                    setCurrentTimer(0);
                }

                setEndStartTime(null);
                setIsTimerRunning(false);
                
            } else {
                console.log(`📝 No saved scores for player ${player.id}, using defaults`);
                setScores(defaultScores);
                setCurrentEnd(1);
                setEndTimers({});
                setEndStartTime(null);
                setCurrentTimer(0);
                setIsTimerRunning(false);
            }
        }, 100);

        return () => clearTimeout(timer);
    }
}, [player?.id]);
useEffect(() => {
    if (!endStartTime || !isTimerRunning) return; // ✅ Tambah kondisi isTimerRunning

    const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - endStartTime) / 1000);
        setCurrentTimer(elapsed);
    }, 1000);

    return () => clearInterval(interval);
}, [endStartTime, isTimerRunning]); // ✅ Tambah isTimerRunning ke dependency
    // ✅ TAMBAH: Start timer saat end berubah
    
    // 🔥 MODIFIKASI: Auto-save setiap kali scores berubah
    useEffect(() => {
        if (player?.id && scores) {
            saveScoresToStorage(player.id, scores, currentEnd);
        }
    }, [scores, currentEnd, player?.id, endTimers]);  // ✅ TAMBAH endTimers

    // ✅ TAMBAH: Toggle timer play/stop
// ✅ MODIFIKASI: Toggle timer play/stop dengan proper pause/resume
const toggleTimer = () => {
    if (!isTimerRunning) {
        // PLAY: Start atau Resume
        const newStartTime = Date.now() - (currentTimer * 1000);
        setEndStartTime(newStartTime);
        setIsTimerRunning(true);
        console.log(`▶️ Timer STARTED/RESUMED from ${currentTimer}s`);
    } else {
        // PAUSE: Hentikan
        setIsTimerRunning(false);
        setEndStartTime(null);
        console.log(`⏸️ Timer PAUSED at ${currentTimer}s`);
    }
};
  const handlePlayerChange = (newPlayerData) => {
    console.log('🎯 handlePlayerChange TRIGGERED with:', newPlayerData);

    // 🔥 SAVE player lama dengan timer end aktif saat ini
    if (player?.id && player.id !== newPlayerData.id) {
        // Hitung final timer jika sedang berjalan
        const finalTimer = isTimerRunning && endStartTime
            ? Math.floor((Date.now() - endStartTime) / 1000)
            : currentTimer;

        // Update endTimers dengan timer end aktif saat ini
        const updatedEndTimers = {
            ...endTimers,
            [currentEnd]: {
                seconds: finalTimer,
                startedAt: endStartTime,
                finishedAt: isTimerRunning ? null : Date.now() // null jika masih running
            }
        };
        
        // Save dengan status timer yang akurat
        localStorage.setItem(getStorageKey(player.id), JSON.stringify({
            scores: scores,
            lastUpdated: new Date().toISOString(),
            currentEnd: currentEnd,
            endTimers: updatedEndTimers,
            isTimerRunning: isTimerRunning, // 🔥 SIMPAN status running
            pausedTimer: finalTimer // 🔥 SIMPAN timer value saat ini
        }));
        
        console.log(`💾 Saved player ${player.id} - End ${currentEnd} Timer: ${finalTimer}s (Running: ${isTimerRunning})`);
    }

    setPlayer(newPlayerData);

    const savedData = loadScoresFromStorage(newPlayerData.id);

    if (savedData) {
        console.log(`✅ Found saved data for player ${newPlayerData.id}:`, savedData);
        setScores(savedData.scores);
        setCurrentEnd(savedData.currentEnd);

        if (savedData.endTimers) {
            setEndTimers(savedData.endTimers);
            
            // 🔥 LOAD timer untuk end aktif player ini
            const activeEndTimer = savedData.endTimers[savedData.currentEnd];
            const savedTimer = activeEndTimer?.seconds || savedData.pausedTimer || 0;
            
            setCurrentTimer(savedTimer);
            console.log(`⏸️ Loaded End ${savedData.currentEnd} Timer: ${savedTimer}s`);
        } else {
            setCurrentTimer(0);
        }
        
        // 🔥 RESTORE status running jika player sebelumnya sedang running
        const wasRunning = savedData.isTimerRunning || false;
        setIsTimerRunning(wasRunning);
        
        if (wasRunning) {
            // Resume timer dari waktu tersimpan
            const resumeTime = Date.now() - (savedData.pausedTimer || 0) * 1000;
            setEndStartTime(resumeTime);
            console.log(`▶️ Resumed timer for player ${newPlayerData.id}`);
        } else {
            setEndStartTime(null);
        }
        
    } else {
        console.log(`📝 No saved data for player ${newPlayerData.id}, using defaults`);
        setScores(defaultScores);
        setCurrentEnd(1);
        setEndTimers({});
        setEndStartTime(null);
        setCurrentTimer(0);
        setIsTimerRunning(false);
    }

    console.log('✅ Player switch completed!');
};
// ✅ TAMBAH: Clear all scores untuk semua player
const handleClearAllScores = () => {
    if (!confirm('⚠️ PERHATIAN!\n\nIni akan menghapus SEMUA score yang belum disimpan untuk SEMUA pemain di device ini.\n\nApakah Anda yakin?')) {
        return;
    }

    // Hapus localStorage untuk semua player di session
    if (session_players && session_players.length > 0) {
        session_players.forEach(p => {
            localStorage.removeItem(getStorageKey(p.id));
        });
    }

    // Reset state untuk player aktif
    setScores(defaultScores);
    setCurrentEnd(1);
    setEndTimers({});
    setEndStartTime(null);
    setCurrentTimer(0);
    setIsTimerRunning(false);
    setShowMenu(false);

    alert('✅ Semua score telah dihapus untuk semua pemain!');
};
    // Get current end data
    const currentEndData = scores.find(s => s.end_number === currentEnd);
    const currentArrowIndex = currentEndData?.arrows.filter(a => a !== null).length || 0;
    const grandTotal = scores[scores.length - 1]?.running_total || 0;

    // Calculate score value
    const getScoreValue = (value) => {
        if (value === 'X' || value === '6') return 6;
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

   // Handle score input
    const handleScoreInput = (value) => {
        if (currentArrowIndex >= 2) {
            alert('End ini sudah lengkap (2 arrows). Pindah ke end berikutnya.');
            return;
        }

        const newScores = [...scores];
        const endIndex = newScores.findIndex(s => s.end_number === currentEnd);

        if (endIndex !== -1) {
            newScores[endIndex].arrows[currentArrowIndex] = value;
            const updatedScores = recalculateTotals(newScores);
            setScores(updatedScores);

            // ✅ MODIFIKASI: Save timer untuk SETIAP end dengan nilai continuous
            if (currentArrowIndex + 1 >= 2) {
                // Ambil nilai timer saat ini (continuous)
                const currentSeconds = isTimerRunning 
                    ? Math.floor((Date.now() - endStartTime) / 1000)
                    : currentTimer;
                
                const finishedAt = Date.now();
                
                // Update endTimers - SEMUA end menyimpan nilai continuous timer
                const updatedEndTimers = {
                    ...endTimers,
                    [currentEnd]: {
                        seconds: currentSeconds,  // Nilai continuous, bukan reset
                        startedAt: endStartTime,
                        finishedAt: finishedAt
                    }
                };
                setEndTimers(updatedEndTimers);

                console.log(`✅ End ${currentEnd} SAVED - Continuous Timer: ${currentSeconds}s`);

                // Pindah ke end berikutnya TANPA reset timer
                setTimeout(() => {
                    setCurrentEnd(currentEnd + 1);
                    // Timer terus berjalan dengan nilai yang sama
                }, 300);
            }
        }
    };
    // Handle delete arrow
    const handleDeleteArrow = () => {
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
            newScores[endIndex].arrows[lastFilledArrowIndex] = null;
            const updatedScores = recalculateTotals(newScores);
            setScores(updatedScores);
            setCurrentEnd(lastFilledEnd);
        }
    };

    // Handle delete end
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
        newScores[endIndex].arrows = [null, null];
        const updatedScores = recalculateTotals(newScores);
        setScores(updatedScores);
    };

    const handleResetScoring = () => {
        if (!confirm('Apakah Anda yakin ingin memulai scoring baru untuk pemain ini? Semua data yang belum disimpan akan hilang.')) {
            return;
        }

        if (player?.id) {
            localStorage.removeItem(getStorageKey(player.id));
        }

        setScores(defaultScores);
        setCurrentEnd(1);
        setShowMenu(false);

        // ✅ TAMBAH: Reset timer
        setEndTimers({});
        setEndStartTime(null);
        setCurrentTimer(0);

        alert('Scoring telah direset. Anda dapat memulai dari awal.');
    };
    // Handle save to database
    const handleSaveToHistory = async () => {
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

    // 🔥 FORCE SAVE timer end saat ini (kalau masih aktif)
    // 🔥 PERBAIKAN: Finalize semua timer sebelum save
const finalEndTimers = { ...endTimers };

if (isTimerRunning && endStartTime) {
    const finalSeconds = Math.floor((Date.now() - endStartTime) / 1000);
    finalEndTimers[currentEnd] = {
        seconds: finalSeconds,
        startedAt: endStartTime,
        finishedAt: Date.now()
    };
    
    setEndTimers(finalEndTimers);
    setIsTimerRunning(false);
    setEndStartTime(null);
    
    console.log(`⏱️ Force finalized End ${currentEnd}: ${finalSeconds}s before save`);
}

// Tunggu sebentar untuk state update
await new Promise(resolve => setTimeout(resolve, 100));

setShowSaveModal(true);
};
    const handleConfirmSave = async () => {
        if (!roundName.trim()) {
            alert('Silakan masukkan nama round terlebih dahulu.');
            return;
        }

        setIsSavingFinal(true);
        setShowSaveModal(false);

        try {
            const now = new Date();
            const timestamp = now.toISOString();

            // ✅ MODIFIKASI: Tambahkan timer data ke setiap end
            // 🔥 PERBAIKAN: Gunakan endTimers yang sudah di-finalize + logging
const scoresWithTimestamp = scores.map(end => {
    const endTimer = endTimers[end.end_number];
    
    // Log untuk debugging
    if (endTimer) {
        console.log(`End ${end.end_number} timer:`, endTimer.seconds, 'seconds');
    }
    
    return {
        ...end,
        saved_at: timestamp,
        time_taken_seconds: endTimer?.seconds || 0,
        end_started_at: endTimer?.startedAt
            ? new Date(endTimer.startedAt).toISOString()
            : null,
        end_finished_at: endTimer?.finishedAt
            ? new Date(endTimer.finishedAt).toISOString()
            : null,
    };
});

// Log total timer untuk debugging
const totalSeconds = scoresWithTimestamp.reduce((sum, end) => sum + (end.time_taken_seconds || 0), 0);
console.log(`📊 Total time being saved: ${totalSeconds} seconds (${Math.floor(totalSeconds/60)}:${totalSeconds%60})`);

            const response = await axios.post('/player/score/save-to-history', {
                round_name: roundName.trim(),
                scores: scoresWithTimestamp,
                total_score: grandTotal,
                saved_at: timestamp,
            }, {
                headers: {
                    'X-CSRF-TOKEN': csrfToken
                }
            });

            if (response.data.success) {
                if (player?.id) {
                    localStorage.removeItem(getStorageKey(player.id));
                }

                setScores(defaultScores);
                setCurrentEnd(1);

                // ✅ TAMBAH: Reset timer setelah save
                setEndTimers({});
                setEndStartTime(null);
                setCurrentTimer(0);
                setIsTimerRunning(false); // 🔥 TAMBAH INI


                alert('✅ Score berhasil disimpan ke database!\n\nAnda dapat melanjutkan scoring untuk round berikutnya atau switch ke player lain.');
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
        { value: '6', color: darkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600', text: 'text-white' },
        { value: '5', color: darkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600', text: 'text-white' },
        { value: '4', color: darkMode ? 'bg-gray-700 hover:bg-gray-800' : 'bg-gray-800 hover:bg-gray-900', text: 'text-white' },
        { value: '3', color: darkMode ? 'bg-gray-700 hover:bg-gray-800' : 'bg-gray-800 hover:bg-gray-900', text: 'text-white' },
        { value: '2', color: darkMode ? 'bg-gray-300 hover:bg-gray-400' : 'bg-gray-200 hover:bg-gray-300', text: 'text-gray-900' },
        { value: '1', color: darkMode ? 'bg-gray-300 hover:bg-gray-400' : 'bg-gray-200 hover:bg-gray-300', text: 'text-gray-900' },
        { value: 'M', color: darkMode ? 'bg-gray-500 hover:bg-gray-600' : 'bg-gray-400 hover:bg-gray-500', text: 'text-white' },
    ];

    return (
        <>
            <Head title={`Scoring - ${player?.name || 'Player'}`} />

            <div className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'bg-neutral-900' : 'bg-gray-50'}`}>
                {/* Header */}
                <div className={`shadow-lg sticky top-0 z-50 transition-colors duration-300 ${darkMode ? 'bg-neutral-900 border-b border-neutral-800' : 'bg-slate-800'}`}>
                    <div className="flex items-center gap-3 px-4 py-3">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        <div className="flex-1 text-center">
                            <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                [{player?.unique_code || '---'}] Scorekeeper
                            </div>
                        </div>

                        {/* 🔥 MODIFIKASI: Tambahkan callback onPlayerChange */}
                        {session_players && session_players.length > 0 && (
                            <PlayerSwitcher
                                currentPlayer={player}
                                darkMode={darkMode}
                                onPlayerChange={handlePlayerChange}
                            />
                        )}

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
                            <button
                                onClick={handleResetScoring}
                                className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-orange-400"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Reset Score Pemain Ini</span>
                                </div>
                            </button>
                            {/* 🔥 TAMBAHAN BARU: Clear All Scores */}
                            {session_players && session_players.length > 1 && (
                                <button
                                    onClick={handleClearAllScores}
                                    className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-red-500"
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        <span>Hapus Score Semua Pemain</span>
                                    </div>
                                </button>
                            )}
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

                {/* Round Title */}
                <div className={`px-4 py-2.5 text-center font-semibold shadow transition-colors duration-300 ${darkMode ? 'bg-neutral-800 text-amber-400' : 'bg-gray-600 text-white'}`}>
                    {round_name}
                </div>

                {/* Player Info Bar */}
                <div className={`border-b shadow-sm px-4 py-3 transition-colors duration-300 ${darkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`}>
                    <div className="flex items-center justify-between max-w-7xl mx-auto">
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${darkMode ? 'bg-amber-600' : 'bg-green-500'}`}>
                                {currentEnd}
                            </div>
                            <div>
                                <div className={`font-bold ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>{player?.name || 'Loading...'}</div>
                                <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{player?.club || '-'}</div>
                            </div>
                        </div>

                        {/* ✅ TAMBAH: Timer Display */}
                        {/* ✅ MODIFIKASI: Timer Display dengan Play/Stop Button */}
<div className="text-center">
    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Timer</div>
    <div className="flex items-center gap-2">
        <button
            onClick={toggleTimer}
            className={`p-1.5 rounded-lg transition-all ${
                darkMode 
                    ? 'bg-neutral-700 hover:bg-neutral-600' 
                    : 'bg-gray-200 hover:bg-gray-300'
            }`}
        >
            {isTimerRunning ? (
                <svg className={`w-4 h-4 ${darkMode ? 'text-amber-400' : 'text-blue-600'}`} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                </svg>
            ) : (
                <svg className={`w-4 h-4 ${darkMode ? 'text-amber-400' : 'text-blue-600'}`} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            )}
        </button>
        <div className={`text-xl font-bold ${darkMode ? 'text-amber-400' : 'text-blue-600'}`}>
            {formatTime(currentTimer)}
        </div>
    </div>
</div>
                        <div className="text-right">
                            <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Total</div>
                            <div className={`text-2xl font-bold ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>{grandTotal}</div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-auto">
                    {/* Scoring Table */}
                    <div className={`shadow-sm mx-2 my-4 rounded-lg overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-neutral-800' : 'bg-white'}`}>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead className={`sticky top-0 ${darkMode ? 'bg-neutral-900' : 'bg-gray-100'}`}>
                                    <tr>
                                        <th className={`border px-2 py-2 text-xs font-bold w-10 ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}></th>
                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}>1</th>
                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}>2</th>
                                        <th className={`border px-2 py-2 text-xs font-bold w-16 ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}>End</th>
                                        <th className={`border px-2 py-2 text-xs font-bold w-20 ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}>Total</th>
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
                                                className={`cursor-pointer transition-colors ${isCurrentEnd
                                                        ? darkMode ? 'bg-amber-900/30' : 'bg-yellow-50'
                                                        : darkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-50'
                                                    }`}
                                            >
                                                <td className={`border px-2 py-3 text-center font-bold ${darkMode ? 'border-neutral-700 text-gray-400' : 'border-gray-300 text-gray-700'}`}>
                                                    {endData.end_number}
                                                </td>
                                                {[0, 1].map((arrowIdx) => {
                                                    const arrow = endArrows[arrowIdx];
                                                    const isCurrentArrow = isCurrentEnd && arrowIdx === currentArrowIndex;

                                                    return (
                                                        <td
                                                            key={arrowIdx}
                                                            className={`border px-2 py-3 text-center font-bold text-lg transition-all ${darkMode ? 'border-neutral-700' : 'border-gray-300'
                                                                } ${isCurrentArrow
                                                                    ? darkMode
                                                                        ? 'bg-amber-600 ring-2 ring-amber-400 ring-inset'
                                                                        : 'bg-yellow-200 ring-2 ring-yellow-500 ring-inset'
                                                                    : ''
                                                                }`}
                                                        >
                                                            {arrow === 'X' ? (
                                                                <span className={darkMode ? 'text-amber-400 font-black text-xl' : 'text-red-600 font-black text-xl'}>{arrow}</span>
                                                            ) : arrow === 'M' ? (
                                                                <span className="text-gray-400 font-bold">{arrow}</span>
                                                            ) : arrow === '10' ? (
                                                                <span className={darkMode ? 'text-amber-400 font-black' : 'text-blue-600 font-black'}>{arrow}</span>
                                                            ) : arrow ? (
                                                                <span className={darkMode ? 'text-gray-300' : 'text-gray-800'}>{arrow}</span>
                                                            ) : (
                                                                <span className="text-gray-500">-</span>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                                <td className={`border px-2 py-3 text-center font-bold text-base ${darkMode ? 'border-neutral-700 bg-neutral-900 text-gray-300' : 'border-gray-300 bg-gray-50'}`}>
                                                    {endData.end_total || 0}
                                                </td>
                                                <td className={`border px-2 py-3 text-center font-bold text-base ${darkMode ? 'border-neutral-700 bg-amber-900/30 text-amber-400' : 'border-gray-300 bg-green-50 text-green-700'}`}>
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
                                    className={`flex-shrink-0 px-4 py-2.5 rounded-lg font-bold transition-all text-sm ${currentEnd === endData.end_number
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

                    {/* Score Input Keypad */}
                    <div className="px-4 pb-4">
                        <div className={`rounded-lg shadow-lg p-4 transition-colors duration-300 ${darkMode ? 'bg-neutral-800' : 'bg-white'}`}>
                            {/* Info Bar */}
                            {/* Info Bar */}
                            <div className={`flex items-center justify-between mb-4 pb-3 border-b ${darkMode ? 'border-neutral-700' : ''}`}>
                                <div>
                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Current End</div>
                                    <div className={`text-xl font-bold ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>End {currentEnd}</div>
                                </div>
                                <div>
                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Arrow</div>
                                    <div className={`text-xl font-bold ${darkMode ? 'text-amber-400' : 'text-blue-600'}`}>{currentArrowIndex}/2</div>
                                </div>
                                {/* ✅ TAMBAH: Timer di info bar */}
                                {/* ✅ MODIFIKASI: Timer di info bar dengan button */}
<div>
    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Timer</div>
    <div className="flex items-center gap-1">
        <button
            onClick={toggleTimer}
            className={`p-1 rounded transition-all ${
                darkMode 
                    ? 'bg-neutral-700 hover:bg-neutral-600' 
                    : 'bg-gray-200 hover:bg-gray-300'
            }`}
        >
            {isTimerRunning ? (
                <svg className={`w-3 h-3 ${darkMode ? 'text-amber-400' : 'text-orange-600'}`} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                </svg>
            ) : (
                <svg className={`w-3 h-3 ${darkMode ? 'text-amber-400' : 'text-orange-600'}`} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            )}
        </button>
        <div className={`text-xl font-bold ${darkMode ? 'text-amber-400' : 'text-orange-600'}`}>
            {formatTime(currentTimer)}
        </div>
    </div>
</div>
                                <div>
                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>End Total</div>
                                    <div className={`text-xl font-bold ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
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
                                        className={`${btn.color} ${btn.text} py-5 rounded-xl text-3xl font-black shadow-lg active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed`}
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
                                    className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${darkMode ? 'bg-neutral-700 hover:bg-neutral-600 text-white' : 'bg-gray-700 hover:bg-gray-800 text-white'
                                        }`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    Undo Arrow
                                </button>

                                <button
                                    onClick={handleDeleteEnd}
                                    disabled={currentArrowIndex === 0}
                                    className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${darkMode ? 'bg-neutral-700 hover:bg-neutral-600 text-white' : 'bg-gray-700 hover:bg-gray-800 text-white'
                                        }`}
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
                                className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${darkMode
                                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
                                    }`}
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
                    <div className={`rounded-2xl shadow-2xl max-w-md w-full p-6 transition-colors duration-300 ${darkMode ? 'bg-neutral-800' : 'bg-white'}`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${darkMode ? 'bg-amber-600/20' : 'bg-green-100'}`}>
                                <svg className={`w-6 h-6 ${darkMode ? 'text-amber-400' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className={`text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>Simpan Score</h3>
                                <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Masukkan nama round/session</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                Nama Round <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={roundName}
                                onChange={(e) => setRoundName(e.target.value)}
                                placeholder="Contoh: Pagi Round 1, Sore Round 2"
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none font-medium transition-colors duration-300 ${darkMode
                                        ? 'bg-neutral-900 border-neutral-700 text-amber-400 placeholder-gray-600 focus:border-amber-600'
                                        : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                                    }`}
                                autoFocus
                            />
                            <p className={`mt-2 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                Note: Input Round Dengan Sesuai Yang Diberikan Panitia
                            </p>
                        </div>

                        <div className={`rounded-lg p-3 mb-6 ${darkMode ? 'bg-neutral-900' : 'bg-gray-50'}`}>
                            <div className="flex justify-between items-center">
                                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Score:</span>
                                <span className={`text-2xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>{grandTotal}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowSaveModal(false);
                                    setRoundName('');
                                }}
                                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all ${darkMode
                                        ? 'bg-neutral-700 hover:bg-neutral-600 text-gray-300'
                                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                                    }`}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleConfirmSave}
                                disabled={!roundName.trim() || isSavingFinal}
                                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${darkMode
                                        ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
                                    }`}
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