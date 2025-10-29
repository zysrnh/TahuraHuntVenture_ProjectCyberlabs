import { Head } from "@inertiajs/react";
import { useState } from "react";

export default function PlayerHistory({ player, history }) {
    const [selectedRound, setSelectedRound] = useState(null);
    const [detailData, setDetailData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [currentEnd, setCurrentEnd] = useState(1);

    // Get CSRF token
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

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

            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-gray-800 text-white shadow-lg sticky top-0 z-40">
                    <div className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <a 
                                href="/player/profile"
                                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </a>
                            
                            <div className="flex-1">
                                <h1 className="text-lg font-bold">Riwayat Score</h1>
                                <p className="text-xs text-gray-400">{player?.name} • [{player?.unique_code}]</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* History List */}
                <div className="p-4 pb-20">
                    {!history || history.length === 0 ? (
                        <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-gray-200">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <p className="text-gray-700 font-semibold mb-2">Belum ada riwayat score</p>
                            <p className="text-gray-500 text-sm mb-6">Mulai scoring untuk melihat riwayat</p>
                            <a 
                                href="/player/scoring"
                                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                                    className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200 hover:shadow-md transition-all"
                                >
                                    <div className="p-4">
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                                                #{index + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 text-base mb-1">
                                                    {item.round_name}
                                                </h3>
                                                <p className="text-xs text-gray-500">
                                                    {formatDate(item.date)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between mb-3 p-3 bg-gray-50 rounded-lg">
                                            <span className="text-sm text-gray-600 font-medium">Total Score</span>
                                            <span className="text-3xl font-black text-green-600">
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
                                            className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-semibold transition-all active:scale-95"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                            className="min-h-screen bg-gray-50 flex flex-col w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="bg-gray-800 text-white shadow-lg sticky top-0 z-50">
                                <div className="flex items-center justify-between px-4 py-3">
                                    <button 
                                        type="button"
                                        onClick={closeDetail}
                                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                    
                                    <div className="flex-1 text-center">
                                        <div className="text-xs text-gray-400">[{player?.unique_code}] Detail Score</div>
                                    </div>

                                    <div className="w-10"></div>
                                </div>
                            </div>

                            {/* Round Title */}
                            <div className="bg-gray-600 text-white px-4 py-2.5 text-center font-semibold shadow">
                                {selectedRound}
                            </div>

                            {/* Player Info */}
                            <div className="bg-white border-b shadow-sm px-4 py-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                            {currentEnd}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900">{player?.name}</div>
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
                            {isLoading ? (
                                <div className="flex-1 flex items-center justify-center py-20">
                                    <div className="text-center">
                                        <svg className="animate-spin h-10 w-10 text-green-600 mx-auto mb-3" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <p className="text-gray-500 font-medium">Memuat data...</p>
                                    </div>
                                </div>
                            ) : detailData ? (
                                <div className="pb-6">
                                    {/* Scoring Table */}
                                    <div className="bg-white shadow-sm mx-2 my-4 rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full border-collapse">
                                                <thead className="bg-gray-100">
                                                    <tr>
                                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-10"></th>
                                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">1</th>
                                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">2</th>
                                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-16">End</th>
                                                        <th className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 w-20">Total</th>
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
                                                                    isCurrentEnd ? 'bg-yellow-50' : 'hover:bg-gray-50'
                                                                }`}
                                                            >
                                                                <td className="border border-gray-300 px-2 py-3 text-center font-bold text-gray-700">
                                                                    {endData.end_number}
                                                                </td>
                                                                {[0, 1].map((arrowIdx) => {
                                                                    const arrow = endArrows[arrowIdx];
                                                                    const isCurrentArrow = isCurrentEnd && arrow !== null && arrow !== undefined;
                                                                    
                                                                    return (
                                                                        <td 
                                                                            key={arrowIdx}
                                                                            className={`border border-gray-300 px-2 py-3 text-center font-bold text-lg transition-all ${
                                                                                isCurrentArrow ? 'bg-yellow-200' : ''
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
                                            {detailData.scores && detailData.scores.map((endData) => (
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
                                </div>
                            ) : (
                                <div className="flex-1 flex items-center justify-center py-20">
                                    <div className="text-center">
                                        <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <p className="text-gray-500 font-medium">Data tidak tersedia</p>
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