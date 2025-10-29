import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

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
                setTimeLeft(
                    `${hours.toString().padStart(2, '0')}:${minutes
                        .toString()
                        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                );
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
            minimumFractionDigits: 0,
        }).format(value);
    };

    const getGenderLabel = (gender) => {
        return gender === 'male' ? 'Laki-laki' : 'Perempuan';
    };

    const getBackgroundImage = () => {
        return registrationType === 'individual'
            ? '/images/PeroranganPanah.jpg'
            : '/images/RegisGrup.jpg';
    };

    const handleSelectChannel = (channel) => {
        setSelectedChannel(channel);
        setShowChannelModal(false);
        setError(null);
    };

    // ✅ Versi baru — tidak pakai router.post untuk menghindari CORS
    const handleProceedPayment = () => {
        if (!selectedChannel) {
            setError('Pilih metode pembayaran terlebih dahulu');
            return;
        }

        if (isProcessing) return; // prevent double click
        setIsProcessing(true);
        setError(null);

        console.log('💳 Processing payment...', {
            order_id: orderId,
            trx_id: trxId,
            channel: selectedChannel.channel_code,
        });

        try {
            // Buat form POST manual (aman untuk redirect)
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = '/payment/process';

            const fields = {
                order_id: orderId,
                trx_id: trxId || '',
                payment_channel: selectedChannel.channel_code,
                _token:
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            };

            for (const [key, value] of Object.entries(fields)) {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = value;
                form.appendChild(input);
            }

            document.body.appendChild(form);
            form.submit(); // ⏩ Redirect ke backend dan lanjut ke Faspay
        } catch (err) {
            console.error('❌ Payment process error:', err);
            setError('Terjadi kesalahan saat memproses pembayaran.');
            setIsProcessing(false);
        }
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
                    {/* Background Image */}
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
                                className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 object-contain"
                            />
                        </div>
                        <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 text-white z-10">
                            <p className="text-xs sm:text-sm font-semibold drop-shadow-lg">
                                Copyright 2025 © Tahura Archery Huntventure
                            </p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="w-full lg:w-1/2 bg-white">
                        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto w-full">

                            {/* Dev Mode */}
                            {isDevelopment && (
                                <div className="mb-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg p-3">
                                    <p className="text-yellow-800 font-semibold text-sm">
                                        🧪 DEVELOPMENT MODE - Pembayaran akan disimulasikan
                                    </p>
                                </div>
                            )}

                            {/* Header */}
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

                            {/* Payment Channel Selection */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-900 mb-3">
                                    Pilih Metode Pembayaran
                                </label>

                                {selectedChannel ? (
                                    <div className="border-2 border-green-500 rounded-xl p-4 bg-green-50">
                                        <div className="flex items-center justify-between">
                                            <p className="font-bold text-gray-900">
                                                {getChannelIcon(selectedChannel.channel_code)} {selectedChannel.channel_name}
                                            </p>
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
                                        <span className="text-gray-600 font-semibold">
                                            + Pilih Metode Pembayaran
                                        </span>
                                    </button>
                                )}
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mb-4 bg-red-50 border-2 border-red-200 rounded-lg p-3">
                                    <p className="text-red-800 text-sm">{error}</p>
                                </div>
                            )}

                            {/* Button */}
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
                                        Mengarahkan ke Faspay...
                                    </span>
                                ) : (
                                    'LANJUTKAN PEMBAYARAN'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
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
                                    <p className="font-bold text-gray-900">
                                        {getChannelIcon(channel.channel_code)} {channel.channel_name}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
