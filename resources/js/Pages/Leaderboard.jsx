import { Head } from "@inertiajs/react";
import { useState } from "react";

export default function Leaderboard({ 
    leaderboard = [], 
    availableRounds = [], 
    availableCategories = [],
    selectedRound = 'all',
    selectedCategory = null,
    selectedGender = null
}) {
    const [filterRound, setFilterRound] = useState(selectedRound || 'all');
    const [filterCategory, setFilterCategory] = useState(selectedCategory || '');
    const [filterGender, setFilterGender] = useState(selectedGender || '');

    const handleFilter = () => {
        const params = new URLSearchParams();
        if (filterRound) params.append('round', filterRound);
        if (filterCategory) params.append('category', filterCategory);
        if (filterGender) params.append('gender', filterGender);
        window.location.href = `/leaderboard?${params.toString()}`;
    };

    const getRankColor = (rank) => {
        if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
        if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
        if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white';
        return 'bg-gray-100 text-gray-900';
    };

    const getRankIcon = (rank) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `#${rank}`;
    };

    const formatCategory = (category) => {
        const categories = {
            'compound-target': 'Compound Target',
            'compound-hunting': 'Compound Hunting',
            'recurve-wooden': 'Recurve Wooden',
            'recurve-olympic': 'Recurve Olympic',
            'recurve-hunting': 'Recurve Hunting',
            'recurve-barebow': 'Recurve Barebow',
            'recurve-recreational': 'Recurve Recreational',
            'traditional-horsebow': 'Traditional Horsebow',
            'traditional-jemparing': 'Traditional Jemparing',
        };
        return categories[category] || category?.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || '-';
    };

    const getCategoryColor = (category) => {
        if (category?.startsWith('compound')) return 'bg-blue-900 text-blue-200';
        if (category?.startsWith('recurve')) return 'bg-purple-900 text-purple-200';
        if (category?.startsWith('traditional')) return 'bg-amber-900 text-amber-200';
        return 'bg-gray-700 text-gray-300';
    };

    return (
        <>
            <Head title="Leaderboard" />

            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                {/* Header */}
                <div className="bg-gray-800 border-b border-gray-700 shadow-2xl">
                    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-4">
                            <div className="text-5xl">🏆</div>
                            <div>
                                <h1 className="text-3xl font-black text-white tracking-tight">
                                    LEADERBOARD
                                </h1>
                                <p className="text-gray-400 text-sm mt-1">
                                    Real-time archery competition rankings
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
                    <div className="bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-700">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {/* Round Filter */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-2">
                                    🎯 Round
                                </label>
                                <select
                                    value={filterRound}
                                    onChange={(e) => setFilterRound(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="">All Rounds</option>
                                    {availableRounds.map((round) => (
                                        <option key={round} value={round}>
                                            {round}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-2">
                                    🏹 Kategori
                                </label>
                                <select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="">All Categories</option>
                                    {availableCategories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {formatCategory(cat)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Gender Filter */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-2">
                                    👤 Gender
                                </label>
                                <select
                                    value={filterGender}
                                    onChange={(e) => setFilterGender(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="">All</option>
                                    <option value="male">Putra</option>
                                    <option value="female">Putri</option>
                                </select>
                            </div>

                            {/* Apply Button */}
                            <div className="flex items-end">
                                <button
                                    onClick={handleFilter}
                                    className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Leaderboard Table */}
                <div className="max-w-7xl mx-auto px-4 pb-12 sm:px-6 lg:px-8">
                    <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
                        {leaderboard.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="text-6xl mb-4">🎯</div>
                                <h3 className="text-xl font-bold text-gray-400 mb-2">
                                    No Data Available
                                </h3>
                                <p className="text-gray-500">
                                    Scores will appear here once players start competing
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-900">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Rank
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Player
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Club
                                            </th>
                                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Gender
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Ends
                                            </th>
                                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                Score
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {leaderboard.map((player) => (
                                            <tr 
                                                key={player.unique_code} 
                                                className="hover:bg-gray-700 transition-colors"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className={`inline-flex items-center justify-center px-4 py-2 rounded-lg font-black text-lg ${getRankColor(player.rank)}`}>
                                                        {getRankIcon(player.rank)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-white text-lg">
                                                        {player.player_name}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-300">
                                                        {player.club}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                                        player.gender === 'male' 
                                                            ? 'bg-blue-900 text-blue-200' 
                                                            : 'bg-pink-900 text-pink-200'
                                                    }`}>
                                                        {player.gender === 'male' ? '♂ Putra' : '♀ Putri'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(player.bow_category)}`}>
                                                        {formatCategory(player.bow_category)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="text-sm font-semibold text-gray-300">
                                                        {player.completed_ends} / 12
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="text-2xl font-black text-green-400">
                                                        {player.total_score}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}