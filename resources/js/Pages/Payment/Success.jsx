import { Head } from '@inertiajs/react';

export default function Success({ registration, allRegistrations = [], totalParticipants = 1 }) {
    const isGroup = totalParticipants > 1;

    return (
        <>
            <Head title="Pembayaran Berhasil - Tahura Archery" />
            
            <div className="min-h-screen bg-[#00a859] flex items-center justify-center p-4">
                <div className="max-w-2xl w-full">
                    {/* Success Icon */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-xl mb-6">
                            <svg className="w-10 h-10 text-[#00a859]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-black text-gray-900 mb-2">
                            PEMBAYARAN BERHASIL
                        </h1>
                        <p className="text-lg text-gray-700">
                            Terima kasih telah mendaftar
                        </p>
                    </div>

                    {/* Main Card */}
                    <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
                        {/* Detail Registrasi - Single */}
                        {!isGroup && (
                            <div className="bg-gray-50 rounded-xl p-6 mb-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-[#00a859]" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                    </svg>
                                    Detail Registrasi
                                </h2>
                                
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-sm text-gray-600">Nama</span>
                                        <span className="font-semibold text-gray-900">
                                            {registration.name}
                                        </span>
                                    </div>
                                    
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-sm text-gray-600">Kode Unik</span>
                                        <span className="font-mono font-bold text-[#00a859] text-lg">
                                            {registration.unique_code}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Participants List for Group */}
                        {isGroup && allRegistrations.length > 0 && (
                            <>
                                <div className="bg-gray-50 rounded-xl p-6 mb-6 border border-gray-100">
                                    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <svg className="w-5 h-5 text-[#00a859]" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                        </svg>
                                        Detail Registrasi
                                    </h2>
                                    
                                    <div className="space-y-4">
                                        {allRegistrations.map((reg, index) => (
                                            <div key={reg.id} className="bg-white rounded-lg p-4 border border-gray-200">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="w-8 h-8 bg-[#00a859] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                        {index + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-gray-900">{reg.name}</p>
                                                        <p className="text-xs text-gray-500">{reg.phone}</p>
                                                    </div>
                                                    <svg className="w-5 h-5 text-[#00a859] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                                    </svg>
                                                </div>
                                                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                                    <span className="text-xs text-gray-600">Kode Unik</span>
                                                    <span className="font-mono font-bold text-[#00a859]">
                                                        {reg.unique_code}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-blue-50 rounded-xl p-6 mb-6 border-2 border-blue-200">
                                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                                        </svg>
                                        Daftar Peserta ({totalParticipants} orang)
                                    </h3>
                                    <div className="space-y-2">
                                        {allRegistrations.map((reg, index) => (
                                            <div key={reg.id} className="bg-white rounded-lg p-3 flex items-center justify-between border border-blue-100">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{reg.name}</p>
                                                        <p className="text-xs text-gray-500">{reg.phone}</p>
                                                    </div>
                                                </div>
                                                <svg className="w-5 h-5 text-[#00a859]" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                                </svg>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Next Steps */}
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                                <svg className="w-5 h-5 text-[#00a859]" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                                </svg>
                                Langkah Selanjutnya
                            </h3>
                            
                            <div className="space-y-4">
                                <div className="flex gap-3 items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-[#00a859] rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                        1
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <p className="font-semibold text-gray-900">Cek WhatsApp Anda</p>
                                        <p className="text-sm text-gray-600">
                                            {isGroup 
                                                ? `QR Code akan dikirim ke WhatsApp setiap peserta (${totalParticipants} orang) dalam beberapa menit`
                                                : 'QR Code akan dikirim ke WhatsApp Anda dalam beberapa menit'
                                            }
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3 items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-[#00a859] rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                        2
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <p className="font-semibold text-gray-900">Simpan QR Code</p>
                                        <p className="text-sm text-gray-600">
                                            Screenshot atau simpan QR Code untuk check-in saat acara
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3 items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-[#00a859] rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                        3
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <p className="font-semibold text-gray-900">Gunakan QR untuk Login Scoring</p>
                                        <p className="text-sm text-gray-600">
                                            Scan QR Code Anda untuk masuk ke sistem scoring saat acara
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3 items-start">
                                    <div className="flex-shrink-0 w-8 h-8 bg-[#00a859] rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                        4
                                    </div>
                                    <div className="flex-1 pt-1">
                                        <p className="font-semibold text-gray-900">Join Grup WhatsApp</p>
                                        <p className="text-sm text-gray-600">
                                            Dapatkan info terbaru dan update acara
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                                <a
                                    href="/player/login"
                                    className="w-full inline-flex items-center justify-center gap-2 bg-[#00a859] hover:bg-[#008f4d] text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
                                    </svg>
                                    Login Scoring
                                </a>
                                
                                <a
                                    href="https://chat.whatsapp.com/C82cjaZBm5V5N4iiwhELrS?mode=wwt"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-[#00a859] border-2 border-[#00a859] px-6 py-3 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                                    </svg>
                                    Gabung Grup WhatsApp
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Back to Home Button */}
                    <div className="text-center">
                        <a
                            href="/"
                            className="inline-flex items-center gap-2 text-white hover:text-gray-100 font-semibold transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                            </svg>
                            Kembali ke Beranda
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}