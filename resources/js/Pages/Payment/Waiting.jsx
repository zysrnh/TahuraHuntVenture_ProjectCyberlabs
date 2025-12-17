import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';

export default function Waiting({ 
    registration,
    orderId,
    billNo,
    trxId,
    amount,
    paymentStatus,
    checkStatusUrl 
}) {
    const [status, setStatus] = useState(paymentStatus);
    const [checking, setChecking] = useState(false);
    const [countdown, setCountdown] = useState(10);
    const [manualCheckCount, setManualCheckCount] = useState(0);

    // Format currency
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    // Auto check status setiap 10 detik
    useEffect(() => {
        const interval = setInterval(() => {
            checkPaymentStatus();
        }, 10000); // 10 detik

        return () => clearInterval(interval);
    }, []);

    // Countdown untuk next check
    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) return 10;
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const checkPaymentStatus = async () => {
        if (checking) return;
        
        setChecking(true);
        
        try {
            const response = await fetch(checkStatusUrl);
            const data = await response.json();
            
            if (data.success && data.payment_status === 'paid') {
                // Pembayaran berhasil! Redirect ke success page
                router.visit(`/payment/success/${registration.id}`);
            } else {
                setStatus(data.payment_status);
                setCountdown(10); // Reset countdown
            }
        } catch (error) {
            console.error('Error checking status:', error);
        } finally {
            setChecking(false);
        }
    };

    const handleManualCheck = () => {
        setManualCheckCount(prev => prev + 1);
        checkPaymentStatus();
    };

    const handleBackToPayment = () => {
        // Kembali ke halaman checkout untuk pilih metode lain atau coba lagi
        window.location.href = '/payment/checkout';
    };

    return (
        <>
            <Head title="Menunggu Pembayaran - Tahura Archery" />
            
            <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center p-4">
                <div className="max-w-lg w-full">
                    {/* Status Icon */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-yellow-100 rounded-full shadow-xl mb-6 animate-pulse">
                            <svg className="w-12 h-12 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2">
                            MENUNGGU PEMBAYARAN
                        </h1>
                        <p className="text-lg text-gray-600">
                            Silakan selesaikan pembayaran Anda
                        </p>
                    </div>

                    {/* Warning Message */}
                    <div className="bg-yellow-100 border-2 border-yellow-400 rounded-xl p-4 mb-6">
                        <div className="flex items-start gap-3">
                            <svg className="w-6 h-6 text-yellow-700 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <div className="flex-1">
                                <p className="font-semibold text-yellow-800 mb-1">
                                    Jangan Tutup Halaman Ini!
                                </p>
                                <p className="text-sm text-yellow-700">
                                    Halaman ini akan otomatis memperbarui status pembayaran Anda. Jika Anda menutup halaman sebelum menyelesaikan pembayaran, data registrasi tetap tersimpan tapi QR Code tidak akan dikirim.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Main Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
                        {/* Order Info */}
                        <div className="border-b border-gray-200 pb-4 mb-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-600">Order ID</span>
                                <span className="font-mono font-semibold text-gray-900">{orderId}</span>
                            </div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-600">Nama</span>
                                <span className="font-semibold text-gray-900">{registration.name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Total Pembayaran</span>
                                <span className="font-bold text-xl text-gray-900">{formatCurrency(amount)}</span>
                            </div>
                        </div>

                        {/* Status Check */}
                        <div className="bg-gray-50 rounded-xl p-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">Status Pembayaran</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    status === 'paid' ? 'bg-green-100 text-green-800' :
                                    status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {status === 'paid' ? 'LUNAS' :
                                     status === 'pending' ? 'MENUNGGU' :
                                     status.toUpperCase()}
                                </span>
                            </div>
                            
                            {status !== 'paid' && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    {checking ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4 text-yellow-600" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            <span>Memeriksa status...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                            </svg>
                                            <span>Pengecekan otomatis dalam {countdown} detik</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Manual Check Button */}
                        <button
                            onClick={handleManualCheck}
                            disabled={checking}
                            className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-3"
                        >
                            {checking ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Memeriksa...
                                </span>
                            ) : (
                                `Cek Status Pembayaran ${manualCheckCount > 0 ? `(${manualCheckCount})` : ''}`
                            )}
                        </button>

                        {/* Instructions */}
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                Cara Menyelesaikan Pembayaran
                            </h3>
                            <ol className="space-y-2 text-sm text-gray-700">
                                <li className="flex gap-2">
                                    <span className="font-bold">1.</span>
                                    <span>Kembali ke halaman Faspay dan selesaikan pembayaran</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="font-bold">2.</span>
                                    <span>Setelah pembayaran berhasil, halaman ini akan otomatis update</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="font-bold">3.</span>
                                    <span>QR Code akan dikirim ke WhatsApp Anda</span>
                                </li>
                            </ol>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={handleBackToPayment}
                            className="w-full py-3 bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-300 font-semibold rounded-lg transition-all"
                        >
                            Pilih Metode Pembayaran Lain
                        </button>
                        
                        <a
                            href="/"
                            className="block text-center text-gray-600 hover:text-gray-800 font-semibold transition-colors"
                        >
                            Kembali ke Beranda
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}