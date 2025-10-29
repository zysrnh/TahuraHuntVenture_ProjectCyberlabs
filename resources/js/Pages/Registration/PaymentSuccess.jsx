import { Head } from "@inertiajs/react";
import React, { useState, useEffect } from 'react';

export default function PaymentSuccess({ registration, allParticipants }) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsAnimating(true), 10);
        setTimeout(() => setShowConfetti(true), 300);
    }, []);

    return (
        <>
            <Head title="Pembayaran Berhasil" />
            
            <div className="fixed inset-0 z-50">
                {/* Animated Background */}
                <div
                    className={`fixed inset-0 transition-all duration-700 ${isAnimating ? "opacity-100" : "opacity-0"}`}
                    style={{
                        background: 'linear-gradient(135deg, #00A859 0%, #00D66E 50%, #00A859 100%)',
                        backgroundSize: '200% 200%',
                    }}
                />

                {/* Confetti Effect */}
                {showConfetti && (
                    <div className="fixed inset-0 pointer-events-none overflow-hidden">
                        {[...Array(30)].map((_, i) => {
                            const colors = ['#FFD700', '#FFA500', '#FF69B4', '#87CEEB', '#FFFFFF'];
                            const randomColor = colors[Math.floor(Math.random() * colors.length)];
                            const randomLeft = `${Math.random() * 100}%`;
                            const randomDelay = `${Math.random() * 2}s`;
                            const randomDuration = `${2 + Math.random() * 2}s`;
                            
                            return (
                                <div
                                    key={i}
                                    className="absolute w-3 h-3 rounded-full"
                                    style={{
                                        left: randomLeft,
                                        top: '-10%',
                                        backgroundColor: randomColor,
                                        animation: `confetti ${randomDuration} ease-in forwards ${randomDelay}`,
                                    }}
                                />
                            );
                        })}
                    </div>
                )}

                <div className="flex items-center justify-center min-h-screen p-4 relative overflow-y-auto">
                    <div className={`relative transform transition-all duration-700 max-w-xl w-full my-8 ${isAnimating ? "scale-100 opacity-100 translate-y-0" : "scale-90 opacity-0 translate-y-10"}`}>

                        {/* Main Card */}
                        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

                            {/* Header Section with Icon */}
                            <div className="relative bg-gradient-to-br from-green-400 to-emerald-500 pt-12 pb-8 px-8">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>

                                <div className="relative text-center">
                                    <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-lg mb-6 animate-bounce">
                                        <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>

                                    <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-wide">
                                        PEMBAYARAN BERHASIL!
                                    </h2>
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="p-6 md:p-7">
                                <p className="text-center text-gray-700 text-lg font-semibold mb-6">
                                    Terima kasih telah mendaftar! Kami sangat senang Anda bergabung.
                                </p>

                                {/* Participant List */}
                                {allParticipants && allParticipants.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="font-bold text-gray-800 text-lg mb-3">Peserta Terdaftar:</h3>
                                        <div className="space-y-2">
                                            {allParticipants.map((participant, index) => (
                                                <div key={index} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                            <span className="text-white font-bold text-sm">{index + 1}</span>
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="font-semibold text-gray-900">{participant.name}</p>
                                                            <p className="text-sm text-gray-500">Kode: {participant.unique_code}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Steps Card */}
                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 mb-5 border-2 border-blue-100 shadow-sm">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="flex-shrink-0 w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center">
                                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <h3 className="font-bold text-gray-800 text-lg">Langkah Selanjutnya</h3>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex gap-3 items-start">
                                            <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">1</div>
                                            <div className="flex-1 pt-0.5">
                                                <p className="text-gray-700 font-medium text-sm">QR Code akan dikirim ke WhatsApp dalam beberapa menit</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 items-start">
                                            <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">2</div>
                                            <div className="flex-1 pt-0.5">
                                                <p className="text-gray-700 font-medium text-sm">Simpan QR Code untuk check-in saat acara</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 items-start">
                                            <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">3</div>
                                            <div className="flex-1 pt-0.5">
                                                <p className="text-gray-700 font-medium text-sm">Join grup WhatsApp untuk info terbaru</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* WhatsApp CTA */}
                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 mb-4">
                                    <button
                                        onClick={() => window.open('https://chat.whatsapp.com/C82cjaZBm5V5N4iiwhELrS?mode=wwt', '_blank')}
                                        className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold text-sm transition-all shadow-md hover:shadow-lg hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
                                    >
                                        <svg className="w-5 h-5 group-hover:rotate-12 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                        </svg>
                                        <span className="group-hover:translate-x-1 transition-transform">Gabung Grup WhatsApp Sekarang</span>
                                    </button>
                                </div>

                                {/* Close Button */}
                                <div className="text-center">
                                    <a
                                        href="/form"
                                        className="text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors inline-flex items-center gap-2 px-6 py-2 rounded-lg hover:bg-gray-100"
                                    >
                                        <span>Kembali ke Beranda</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <style>{`
                    @keyframes confetti {
                        0% {
                            transform: translateY(0) rotateZ(0deg);
                            opacity: 1;
                        }
                        100% {
                            transform: translateY(100vh) rotateZ(720deg);
                            opacity: 0;
                        }
                    }
                `}</style>
            </div>
        </>
    );
}