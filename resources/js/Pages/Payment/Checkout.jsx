import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';

export default function PaymentCheckout({ 
    orderId,
    trxId,
    billNo,
    amount, 
    pricePerParticipant,
    registrationType,
    totalParticipants,
    participants,
    itemDetails,
    paymentChannels,
    expiredAt,
    isDevelopment
}) {
    const [selectedChannel, setSelectedChannel] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [showChannelModal, setShowChannelModal] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');

    // Countdown timer
    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = new Date(expiredAt) - new Date();
            
            if (difference > 0) {
                const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((difference / 1000 / 60) % 60);
                const seconds = Math.floor((difference / 1000) % 60);
                
                setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            } else {
                setTimeLeft('EXPIRED');
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, [expiredAt]);

    console.log('🔍 Checkout page loaded', {
        orderId,
        trxId,
        billNo,
        amount,
        totalParticipants,
        registrationType,
        paymentChannels,
        isDevelopment,
    });

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(value);
    };

    const getGenderLabel = (gender) => {
        return gender === 'male' ? 'Laki-laki' : 'Perempuan';
    };

    const getBackgroundImage = () => {
        return registrationType === 'individual' ? '/images/PeroranganPanah.jpg' : '/images/RegisGrup.jpg';
    };

    const handleSelectChannel = (channel) => {
        setSelectedChannel(channel);
        setShowChannelModal(false);
        setError(null);
    };

    const handleProceedPayment = () => {
        if (!selectedChannel) {
            setError('Pilih metode pembayaran terlebih dahulu');
            return;
        }

        if (isProcessing) return; // Prevent double click

        setIsProcessing(true);
        setError(null);

        console.log('💳 Processing payment...', {
            order_id: orderId,
            trx_id: trxId,
            channel: selectedChannel.channel_code,
        });

        // Open payment URL immediately
        if (selectedChannel.payment_url) {
            window.open(selectedChannel.payment_url, '_blank');
        }

        // Submit to backend
        router.post('/payment/process', {
            order_id: orderId,
            trx_id: trxId,
            payment_channel: selectedChannel.channel_code,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                console.log('✅ Payment recorded successfully');
                // Will redirect automatically from backend
            },
            onError: (errors) => {
                console.error('❌ Error:', errors);
                setError(Object.values(errors)[0] || 'Terjadi kesalahan');
                setIsProcessing(false);
            },
            onFinish: () => {
                // Don't set processing to false here, let redirect happen
            }
        });
    };

    const getChannelIcon = (channelCode) => {
        const icons = {
            '401': '🏦 Mandiri',
            '402': '🏦 BRI',
            '403': '🏦 BNI',
            '408': '🏦 Permata',
            '701': '📱 QRIS',
        };
        return icons[channelCode] || '💳';
    };

    return (
        <>
            <Head title="Payment Checkout - Tahura Archery" />
            
            <div className="min-h-screen">
                <div className="flex flex-col lg:flex-row min-h-screen">
                    {/* Background Image - Desktop */}
                    <div
                        className="hidden lg:block lg:w-1/2 relative sticky top-0 h-screen"
                        style={{
                            backgroundImage: `url(${getBackgroundImage()})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    >
                        <div className="absolute inset-0 bg-black/20"></div>

                        <div className="absolute top-6 left-6 sm:top-8 sm:left-8 z-10">
                            <img
                                src="/images/LogoTahura.png"
                                alt="Tahura"
                                className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 object-contain animate-[fadeInDown_0.8s_ease-out] flex-shrink-0"
                            />
                        </div>

                        <div className="absolute top-6 right-6 sm:top-8 sm:right-8 flex items-center gap-3 sm:gap-4 lg:gap-6 z-10">
                            <img
                                src="/images/LogoPerpani.png"
                                alt="Perpani"
                                className="h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20 object-contain animate-[fadeInDown_0.8s_ease-out_0.2s_both] flex-shrink-0"
                            />
                            <img
                                src="/images/LogoBACS.png"
                                alt="BACS"
                                className="h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20 object-contain animate-[fadeInDown_0.8s_ease-out_0.4s_both] flex-shrink-0"
                            />
                        </div>

                        <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 text-white z-10 animate-[fadeInUp_0.8s_ease-out_0.6s_both]">
                            <p className="text-xs sm:text-sm font-semibold drop-shadow-lg">
                                Copyright 2025 © Tahura Archery Huntventure
                            </p>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="w-full lg:w-1/2 bg-white">
                        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto w-full">
                    
                            {/* Logo Section - Mobile */}
                            <div className="flex justify-center items-center gap-2 sm:gap-3 mb-6 sm:mb-8 lg:hidden flex-wrap">
                                <img src="/images/LogoTahura.png" alt="Tahura" className="h-8 w-8 sm:h-10 sm:w-10 object-contain" />
                                <img src="/images/LogoPerpani.png" alt="Perpani" className="h-10 w-10 sm:h-12 sm:w-12 object-contain" />
                                <img src="/images/LogoBACS.png" alt="BACS" className="h-8 w-8 sm:h-10 sm:w-10 object-contain" />
                            </div>

                            {/* Development Mode Badge */}
                            {isDevelopment && (
                                <div className="mb-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg p-3">
                                    <p className="text-yellow-800 font-semibold text-sm">
                                        🧪 DEVELOPMENT MODE - Pembayaran akan disimulasikan
                                    </p>
                                </div>
                            )}

                            {/* Header Section */}
                            <div className="mb-6 sm:mb-8">
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                                    Pembayaran
                                </h2>
                                <p className="text-sm sm:text-base text-gray-600">
                                    Tahura Archery Huntventure 2025
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    <span className="text-xs sm:text-sm text-gray-500">Order ID:</span>
                                    <span className="font-mono font-semibold text-sm">{orderId}</span>
                                </div>
                            </div>

                            {/* Timer */}
                            <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-red-800">Batas Waktu Pembayaran:</span>
                                    <span className="text-2xl font-bold text-red-600">{timeLeft}</span>
                                </div>
                            </div>

                            {/* Registration Type Badge */}
                            <div className="mb-6">
                                <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${
                                    registrationType === 'group' 
                                        ? 'bg-blue-100 text-blue-800' 
                                        : 'bg-green-100 text-green-800'
                                }`}>
                                    {registrationType === 'group' ? '👥 Registrasi Grup' : '👤 Registrasi Individu'}
                                </span>
                            </div>

                            {/* Participants List */}
                            <div className="mb-6 sm:mb-8">
                                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
                                    Daftar Peserta ({totalParticipants} orang)
                                </h3>
                                
                                <div className="space-y-3 sm:space-y-4">
                                    {participants.map((participant, index) => (
                                        <div key={index} className="bg-gray-50 rounded-xl p-3 sm:p-4 border-2 border-gray-200">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm">
                                                            {index + 1}
                                                        </span>
                                                        <p className="font-bold text-gray-900 text-sm sm:text-lg">
                                                            {participant.name}
                                                        </p>
                                                    </div>
                                                    
                                                    <div className="ml-8 sm:ml-10 space-y-1">
                                                        <p className="text-xs sm:text-sm text-gray-600">
                                                            <span className="font-semibold">Club:</span> {participant.club}
                                                        </p>
                                                        <p className="text-xs sm:text-sm text-gray-600">
                                                            <span className="font-semibold">Gender:</span> {getGenderLabel(participant.gender)}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                <div className="text-right flex-shrink-0 ml-4">
                                                    <p className="text-base sm:text-lg font-bold text-green-600">
                                                        {formatCurrency(pricePerParticipant)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Total Section */}
                            <div className="border-t-2 border-gray-200 pt-4 sm:pt-6 mb-6 sm:mb-8">
                                <div className="flex justify-between items-center mb-4 sm:mb-6">
                                    <span className="text-xl sm:text-2xl font-bold text-gray-900">
                                        Total Pembayaran
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-bold text-green-600">
                                        {formatCurrency(amount)}
                                    </span>
                                </div>
                            </div>

                            {/* Payment Channel Selection */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-900 mb-3">
                                    Pilih Metode Pembayaran
                                </label>
                                
                                {selectedChannel ? (
                                    <div className="border-2 border-green-500 rounded-xl p-4 bg-green-50">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-bold text-gray-900">{getChannelIcon(selectedChannel.channel_code)} {selectedChannel.channel_name}</p>
                                                {selectedChannel.va_number && (
                                                    <p className="text-sm text-gray-600 mt-1">VA: {selectedChannel.va_number}</p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => setShowChannelModal(true)}
                                                className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                                            >
                                                Ubah
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setShowChannelModal(true)}
                                        className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all"
                                    >
                                        <span className="text-gray-600 font-semibold">+ Pilih Metode Pembayaran</span>
                                    </button>
                                )}
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-4 bg-red-50 border-2 border-red-200 rounded-lg p-3">
                                    <p className="text-red-800 text-sm">{error}</p>
                                </div>
                            )}

                            {/* Payment Button */}
                            <button
                                onClick={handleProceedPayment}
                                disabled={isProcessing || !selectedChannel}
                                className="w-full py-3 sm:py-4 bg-yellow-400 hover:bg-yellow-500 text-black font-bold text-base sm:text-xl rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {isProcessing ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <svg className="animate-spin h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Memproses...
                                    </span>
                                ) : (
                                    'LANJUTKAN PEMBAYARAN'
                                )}
                            </button>

                            {/* Instructions */}
                            <div className="mt-4 sm:mt-6 bg-blue-50 border-2 border-blue-200 rounded-lg p-3 sm:p-4">
                                <div className="flex items-start gap-3">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <div className="text-xs sm:text-sm text-blue-800">
                                        <p className="font-semibold mb-2">Informasi Penting:</p>
                                        <ul className="list-disc list-inside space-y-1 text-blue-700">
                                            <li>Pilih metode pembayaran yang Anda inginkan</li>
                                            <li>Selesaikan pembayaran sebelum batas waktu</li>
                                            <li>QR Code akan dikirim ke WhatsApp setelah pembayaran berhasil</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <footer className="py-6 sm:py-8 text-center">
                                <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent mb-4 sm:mb-6"></div>
                                <p className="text-sm sm:text-base text-gray-600 font-medium">
                                    © 2025 Tahura Archery Huntventure. All rights reserved.
                                </p>
                            </footer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Channel Modal */}
            {showChannelModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Pilih Metode Pembayaran</h3>
                            <button
                                onClick={() => setShowChannelModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-3">
                            {paymentChannels.map((channel, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSelectChannel(channel)}
                                    className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-left"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-bold text-gray-900">
                                                {getChannelIcon(channel.channel_code)} {channel.channel_name}
                                            </p>
                                            {channel.va_number && (
                                                <p className="text-sm text-gray-600 mt-1">VA: {channel.va_number}</p>
                                            )}
                                        </div>
                                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}