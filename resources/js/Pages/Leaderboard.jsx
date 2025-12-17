import { Head, router } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function Leaderboard({ leaderboard, top10, stats, availableRounds, availableCategories, availableGenders, filters }) {
    // Safe defaults
    const safeLeaderboard = leaderboard || { data: [], links: [] };
    const safeTop10 = top10 || [];
    const safeStats = stats || { total_players: 0, highest_score: 0, average_score: 0 };
    const safeAvailableRounds = availableRounds || [];
    const safeAvailableCategories = availableCategories || [];
    const safeAvailableGenders = availableGenders || [];
    const safeFilters = filters || { round: 'all', category: '', gender: '' };

    const [darkMode, setDarkMode] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [showTop10Modal, setShowTop10Modal] = useState(false);
    const [selectedRound, setSelectedRound] = useState(safeFilters.round || 'all');
    const [selectedCategory, setSelectedCategory] = useState(safeFilters.category || '');
    const [selectedGender, setSelectedGender] = useState(safeFilters.gender || '');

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

    // Handle filter change
    const applyFilters = () => {
        const params = {};
        if (selectedRound && selectedRound !== 'all') params.round = selectedRound;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedGender) params.gender = selectedGender;
        
        router.get('/leaderboard', params, {
            preserveState: false,
            preserveScroll: false,
        });
    };

    // Reset filters
    const resetFilters = () => {
        setSelectedRound('all');
        setSelectedCategory('');
        setSelectedGender('');
        router.get('/leaderboard', {}, {
            preserveState: false,
            preserveScroll: false,
        });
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

    // Get medal emoji
    const getMedalEmoji = (rank) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `#${rank}`;
    };

    // Get rank color
    const getRankColor = (rank) => {
        if (rank === 1) return darkMode ? 'text-yellow-400' : 'text-yellow-600';
        if (rank === 2) return darkMode ? 'text-gray-300' : 'text-gray-500';
        if (rank === 3) return darkMode ? 'text-amber-600' : 'text-amber-700';
        return darkMode ? 'text-gray-400' : 'text-gray-600';
    };

    // Get gender icon
    const getGenderIcon = (gender) => {
        if (gender === 'male') {
            return <span className="text-blue-500 font-bold">♂</span>;
        } else if (gender === 'female') {
            return <span className="text-pink-500 font-bold">♀</span>;
        }
        return null;
    };

    return (
        <>
            <Head title="Leaderboard - Tahura Archery" />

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
                            
                            <div className="flex-1 flex items-center gap-2">
                                <div className="flex items-center gap-2">
                                    <img src="/images/LogoTahura.png" alt="Tahura" className="h-8 w-8 object-contain" />
                                </div>
                                <div>
                                    <h1 className={`text-base sm:text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-white'}`}>
                                        Leaderboard
                                    </h1>
                                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                        Tahura Archery Huntventure
                                    </p>
                                </div>
                            </div>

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

                    {showMenu && (
                        <div className={`border-t shadow-xl ${darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-slate-800 border-slate-700'}`}>
                            <a 
                                href="/player/login"
                                className="block px-4 py-3 hover:bg-white/10 transition-colors border-b border-slate-700 text-white"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                    </svg>
                                    <span>Login Player</span>
                                </div>
                            </a>
                        </div>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="px-4 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className={`rounded-xl p-4 shadow-sm transition-colors duration-300 ${
                            darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                        }`}>
                            <div className={`text-xs sm:text-sm font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Total Players
                            </div>
                            <div className={`text-2xl sm:text-3xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                {safeStats.total_players}
                            </div>
                        </div>
                        <div className={`rounded-xl p-4 shadow-sm transition-colors duration-300 ${
                            darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                        }`}>
                            <div className={`text-xs sm:text-sm font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Highest Score
                            </div>
                            <div className={`text-2xl sm:text-3xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                {safeStats.highest_score}
                            </div>
                        </div>
                        <div className={`rounded-xl p-4 shadow-sm transition-colors duration-300 ${
                            darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                        }`}>
                            <div className={`text-xs sm:text-sm font-medium mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Average Score
                            </div>
                            <div className={`text-2xl sm:text-3xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                {safeStats.average_score}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className={`mx-4 mb-4 rounded-xl p-4 shadow-sm transition-colors duration-300 ${
                    darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                }`}>
                    <div className="flex items-center gap-2 mb-3">
                        <svg className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        <span className={`font-bold text-sm ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>Filter</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                        <div>
                            <label className={`block text-xs font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                Round
                            </label>
                            <select
                                value={selectedRound}
                                onChange={(e) => setSelectedRound(e.target.value)}
                                className={`w-full px-3 py-2 rounded-lg border-2 font-medium text-sm focus:outline-none transition-colors duration-300 ${
                                    darkMode 
                                        ? 'bg-neutral-900 border-neutral-700 text-amber-400 focus:border-amber-600'
                                        : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                                }`}
                            >
                                <option value="all">All Rounds</option>
                                {safeAvailableRounds.filter(r => r !== 'all').map((round) => (
                                    <option key={round} value={round}>{round}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={`block text-xs font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                Bow Category
                            </label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className={`w-full px-3 py-2 rounded-lg border-2 font-medium text-sm focus:outline-none transition-colors duration-300 ${
                                    darkMode 
                                        ? 'bg-neutral-900 border-neutral-700 text-amber-400 focus:border-amber-600'
                                        : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                                }`}
                            >
                                <option value="">All Categories</option>
                                {safeAvailableCategories.map((cat) => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={`block text-xs font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                Gender
                            </label>
                            <select
                                value={selectedGender}
                                onChange={(e) => setSelectedGender(e.target.value)}
                                className={`w-full px-3 py-2 rounded-lg border-2 font-medium text-sm focus:outline-none transition-colors duration-300 ${
                                    darkMode 
                                        ? 'bg-neutral-900 border-neutral-700 text-amber-400 focus:border-amber-600'
                                        : 'bg-white border-gray-300 text-gray-900 focus:border-green-500'
                                }`}
                            >
                                <option value="">Semua Gender</option>
                                {safeAvailableGenders.map((gender) => (
                                    <option key={gender.value} value={gender.value}>{gender.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={applyFilters}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                                darkMode 
                                    ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            Apply Filter
                        </button>
                        <button
                            onClick={resetFilters}
                            className={`px-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                                darkMode 
                                    ? 'bg-neutral-700 hover:bg-neutral-600 text-white'
                                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                            }`}
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* Top 10 Button */}
                <div className="px-4 mb-4">
                    <button
                        onClick={() => setShowTop10Modal(true)}
                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold shadow-lg transition-all ${
                            darkMode 
                                ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-black'
                                : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white'
                        }`}
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        View Top 10
                    </button>
                </div>

                {/* Leaderboard Table */}
                <div className="px-4 pb-6">
                    <div className={`rounded-xl shadow-sm overflow-hidden transition-colors duration-300 ${
                        darkMode ? 'bg-neutral-800 border border-neutral-700' : 'bg-white border border-gray-200'
                    }`}>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className={darkMode ? 'bg-neutral-900' : 'bg-gray-100'}>
                                    <tr>
                                        <th className={`px-3 py-3 text-left text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            Rank
                                        </th>
                                        <th className={`px-3 py-3 text-left text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            Player
                                        </th>
                                        <th className={`px-3 py-3 text-left text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            Club
                                        </th>
                                        <th className={`px-3 py-3 text-left text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            Round
                                        </th>
                                        <th className={`px-3 py-3 text-center text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            Score
                                        </th>
                                        <th className={`px-3 py-3 text-center text-xs font-bold ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
                                            X Count
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${darkMode ? 'divide-neutral-700' : 'divide-gray-200'}`}>
                                    {safeLeaderboard.data && safeLeaderboard.data.length > 0 ? (
                                        safeLeaderboard.data.map((player) => (
                                            <tr key={`${player.unique_code}-${player.round_name}`} className={darkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-50'}>
                                                <td className="px-3 py-4">
                                                    <span className={`text-2xl font-black ${getRankColor(player.rank)}`}>
                                                        {getMedalEmoji(player.rank)}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`font-bold text-sm ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                                            {player.player_name}
                                                        </div>
                                                        {getGenderIcon(player.gender)}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-4">
                                                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                        {player.club || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-4">
                                                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                        {player.round_name}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-4 text-center">
                                                    <div className={`text-xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                                        {player.total_score}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-4 text-center">
                                                    <div className={`text-lg font-black ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
                                                        {player.x_count || 0}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-3 py-8 text-center">
                                                <div className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                                                    No data available
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {safeLeaderboard.links && safeLeaderboard.links.length > 3 && (
                            <div className={`px-4 py-3 border-t ${darkMode ? 'border-neutral-700' : 'border-gray-200'}`}>
                                <div className="flex items-center justify-between">
                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                                        Showing {safeLeaderboard.from || 0} to {safeLeaderboard.to || 0} of {safeLeaderboard.total || 0} results
                                    </div>
                                    <div className="flex gap-1">
                                        {safeLeaderboard.links.map((link, index) => (
                                            <button
                                                key={index}
                                                onClick={() => {
                                                    if (link.url) {
                                                        const url = new URL(link.url);
                                                        const params = Object.fromEntries(url.searchParams);
                                                        if (selectedRound && selectedRound !== 'all') params.round = selectedRound;
                                                        if (selectedCategory) params.category = selectedCategory;
                                                        if (selectedGender) params.gender = selectedGender;
                                                        router.get('/leaderboard', params);
                                                    }
                                                }}
                                                disabled={!link.url}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                                                    link.active
                                                        ? darkMode
                                                            ? 'bg-amber-600 text-black'
                                                            : 'bg-green-600 text-white'
                                                        : darkMode
                                                            ? 'bg-neutral-700 text-gray-300 hover:bg-neutral-600 disabled:opacity-40'
                                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-40'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Top 10 Modal */}
                {showTop10Modal && safeTop10.length > 0 && (
                    <div 
                        className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4"
                        onClick={() => setShowTop10Modal(false)}
                    >
                        <div 
                            className={`rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transition-colors duration-300 ${
                                darkMode ? 'bg-neutral-800' : 'bg-white'
                            }`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={`sticky top-0 px-6 py-4 border-b ${
                                darkMode ? 'bg-neutral-900 border-neutral-700' : 'bg-gray-50 border-gray-200'
                            }`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <svg className={`w-6 h-6 ${darkMode ? 'text-amber-400' : 'text-yellow-600'}`} fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                        <h3 className={`text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                            Top 10 Leaderboard
                                        </h3>
                                    </div>
                                    <button
                                        onClick={() => setShowTop10Modal(false)}
                                        className={`p-2 rounded-lg transition-colors ${
                                            darkMode ? 'hover:bg-neutral-700' : 'hover:bg-gray-200'
                                        }`}
                                    >
                                        <svg className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="space-y-3">
                                    {safeTop10.map((player) => (
                                        <div
                                            key={`${player.unique_code}-${player.round_name}`}
                                            className={`rounded-xl p-4 transition-all ${
                                                player.rank <= 3
                                                    ? darkMode
                                                        ? 'bg-gradient-to-r from-amber-900/40 to-yellow-900/40 border-2 border-amber-600'
                                                        : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400'
                                                    : darkMode
                                                        ? 'bg-neutral-900'
                                                        : 'bg-gray-50'
                                            }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex-shrink-0">
                                                    <span className={`text-3xl font-black ${getRankColor(player.rank)}`}>
                                                        {getMedalEmoji(player.rank)}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`font-bold text-base ${darkMode ? 'text-amber-400' : 'text-gray-900'}`}>
                                                            {player.player_name}
                                                        </div>
                                                        {getGenderIcon(player.gender)}
                                                    </div>
                                                    <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                                                        {player.club || '-'}
                                                    </div>
                                                    <div className={`text-xs mt-1 ${darkMode ? 'text-gray-600' : 'text-gray-500'}`}>
                                                        {player.round_name}
                                                    </div>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <div className={`text-3xl font-black ${darkMode ? 'text-amber-400' : 'text-green-600'}`}>
                                                        {player.total_score}
                                                    </div>
                                                    <div className={`text-base font-black mt-1 ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
                                                        X: {player.x_count || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}