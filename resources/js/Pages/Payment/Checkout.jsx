import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';

export default function PaymentCheckout({ 
    orderId,
    trxId,
    billNo,
    amount, 
    pricePerParticipant,
    isEarlyBird,
    earlyBirdEndDate,
    registrationType,
    totalParticipants,
    participants,
    itemDetails,
    paymentChannels,
    expiredAt,
    checkVoucherUrl,
}) {
    const [selectedChannel, setSelectedChannel] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    const [showChannelModal, setShowChannelModal] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');

    // ✅ VOUCHER STATE
    const [voucherCode, setVoucherCode] = useState('');
    const [voucherDiscount, setVoucherDiscount] = useState(0);
    const [voucherMessage, setVoucherMessage] = useState('');
    const [voucherStatus, setVoucherStatus] = useState(''); // 'valid', 'invalid', 'loading'
    const [isCheckingVoucher, setIsCheckingVoucher] = useState(false);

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
        isEarlyBird,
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

    // ✅ HANDLE CEK VOUCHER
    const handleCheckVoucher = async () => {
        if (!voucherCode.trim()) {
            setVoucherMessage('Masukkan kode voucher');
            setVoucherStatus('invalid');
            return;
        }

        setIsCheckingVoucher(true);
        setVoucherStatus('loading');
        setVoucherMessage('Memeriksa voucher...');

        try {
            const response = await axios.post(checkVoucherUrl, {
                code: voucherCode.trim(),
            });

            console.log('✅ Voucher check response:', response.data);

            if (response.data.valid) {
                setVoucherDiscount(response.data.discount);
                setVoucherMessage(response.data.message);
                setVoucherStatus('valid');
            } else {
                setVoucherDiscount(0);
                setVoucherMessage(response.data.message);
                setVoucherStatus('invalid');
            }
        } catch (err) {
            console.error('❌ Voucher check error:', err);
            setVoucherDiscount(0);
            setVoucherMessage('Gagal memeriksa voucher. Silakan coba lagi.');
            setVoucherStatus('invalid');
        } finally {
            setIsCheckingVoucher(false);
        }
    };

    // ✅ REMOVE VOUCHER
    const handleRemoveVoucher = () => {
        setVoucherCode('');
        setVoucherDiscount(0);
        setVoucherMessage('');
        setVoucherStatus('');
    };

    // ✅ HITUNG TOTAL AKHIR yang akan dikirim ke Faspay
    const finalAmount = Math.max(0, amount - voucherDiscount);
    const originalAmount = amount;
    const showDiscount = voucherDiscount > 0;

    // ✅ Handle BCA Manual - kirim final amount (setelah voucher)
    const handleBcaManual = () => {
        router.visit('/payment/manual-bca', {
            method: 'get',
            data: {
                order_id: orderId,
                trx_id: trxId,
                bill_no: billNo,
                amount: finalAmount,
                price_per_participant: pricePerParticipant,
                registration_type: registrationType,
                total_participants: totalParticipants,
                participants: JSON.stringify(participants),
                expired_at: expiredAt,
                voucher_discount: voucherDiscount,
                voucher_code: voucherCode,
            }
        });
    };

    // ✅ Handle Faspay payment
    const handleProceedPayment = () => {
        if (!selectedChannel) {
            setError('Pilih metode pembayaran terlebih dahulu');
            return;
        }

        // ✅ Cek apakah BCA Manual
        if (selectedChannel.channel_code === 'BCA_MANUAL') {
            handleBcaManual();
            return;
        }

        if (isProcessing) return;
        setIsProcessing(true);
        setError(null);

        console.log('💳 Processing payment...', {
            order_id: orderId,
            trx_id: trxId,
            channel: selectedChannel.channel_code,
            voucher_code: voucherCode,
            voucher_discount: voucherDiscount,
            final_amount: finalAmount,
        });

        try {
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = '/payment/process';

            const fields = {
                order_id: orderId,
                trx_id: trxId || '',
                payment_channel: selectedChannel.channel_code,
                voucher_code: voucherCode || '',
                voucher_discount: voucherDiscount,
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
            form.submit();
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
            'BCA_MANUAL': '🏦 BCA',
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
                    <div className="w-full lg:w-1/2 bg-white overflow-y-auto">
                        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto w-full">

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

                            {/* ✅ EARLY BIRD INFO */}
                            {isEarlyBird && (
                                <div className="mb-6 bg-green-50 border-2 border-green-300 rounded-xl p-4">
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">🎉</span>
                                        <div>
                                            <p className="font-bold text-green-800 mb-1">
                                                Harga Early Bird Aktif!
                                            </p>
                                            <p className="text-sm text-green-700">
                                                Anda mendapat harga spesial {formatCurrency(pricePerParticipant)} per peserta
                                            </p>
                                            <p className="text-xs text-green-600 mt-1">
                                                Berlaku sampai {earlyBirdEndDate}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ✅ VOUCHER INPUT SECTION */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-900 mb-3">
                                    Punya Kode Voucher?
                                </label>

                                {voucherStatus === 'valid' ? (
                                    // ✅ Voucher Valid - Show Applied State
                                    <div className="border-2 border-green-500 rounded-xl p-4 bg-green-50">
                                        <div className="flex items-center justify-between mb-2">
                                            <div>
                                                <p className="font-bold text-green-800 text-lg">
                                                    🎟 {voucherCode.toUpperCase()}
                                                </p>
                                                <p className="text-sm text-green-700">
                                                    {voucherMessage}
                                                </p>
                                            </div>
                                            <button
                                                onClick={handleRemoveVoucher}
                                                className="text-red-600 hover:text-red-800 font-semibold text-sm"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-green-300">
                                            <p className="text-sm text-green-800 font-semibold">
                                                Potongan: {formatCurrency(voucherDiscount)}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    // ✅ Voucher Input Form
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={voucherCode}
                                                onChange={(e) => {
                                                    setVoucherCode(e.target.value.toUpperCase());
                                                    setVoucherStatus('');
                                                    setVoucherMessage('');
                                                }}
                                                onKeyPress={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleCheckVoucher();
                                                    }
                                                }}
                                                placeholder="Masukkan kode voucher"
                                                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-yellow-400 focus:outline-none font-semibold uppercase"
                                                disabled={isCheckingVoucher}
                                            />
                                            <button
                                                onClick={handleCheckVoucher}
                                                disabled={isCheckingVoucher || !voucherCode.trim()}
                                                className="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isCheckingVoucher ? (
                                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                ) : (
                                                    'Gunakan'
                                                )}
                                            </button>
                                        </div>

                                        {/* Voucher Message */}
                                        {voucherMessage && voucherStatus === 'invalid' && (
                                            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-3">
                                                <p className="text-red-800 text-sm">❌ {voucherMessage}</p>
                                            </div>
                                        )}

                                        {voucherStatus === 'loading' && (
                                            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3">
                                                <p className="text-blue-800 text-sm">⏳ {voucherMessage}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* ✅ PRICE SUMMARY */}
                            <div className="mb-6 bg-gray-50 border-2 border-gray-200 rounded-xl p-4">
                                <h3 className="font-bold text-gray-900 mb-3">Ringkasan Pembayaran</h3>
                                
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            {totalParticipants} Peserta × {formatCurrency(pricePerParticipant)}
                                        </span>
                                        <span className="font-semibold">{formatCurrency(originalAmount)}</span>
                                    </div>

                                    {voucherDiscount > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span>Diskon Voucher ({voucherCode})</span>
                                            <span className="font-semibold">-{formatCurrency(voucherDiscount)}</span>
                                        </div>
                                    )}

                                    <div className="border-t-2 border-gray-300 pt-2 mt-2">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-gray-900 text-lg">Total Bayar</span>
                                            <span className="font-bold text-yellow-600 text-2xl">
                                                {formatCurrency(finalAmount)}
                                            </span>
                                        </div>
                                    </div>

                                    {voucherDiscount > 0 && (
                                        <div className="bg-green-100 rounded-lg p-2 mt-2">
                                            <p className="text-xs text-green-800 text-center font-semibold">
                                                🎉 Anda hemat {formatCurrency(voucherDiscount)}!
                                            </p>
                                        </div>
                                    )}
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
                                        Memproses...
                                    </span>
                                ) : (
                                    'LANJUTKAN PEMBAYARAN'
                                )}
                            </button>

                            {/* Info */}
                            <div className="mt-4 text-center">
                                <p className="text-xs text-gray-500">
                                    Dengan melanjutkan, Anda menyetujui syarat dan ketentuan yang berlaku
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showChannelModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto">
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
                            {/* Channel dari Faspay */}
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

                            {/* ✅ Tombol BCA Manual (Hardcoded) */}
                            <button
                                onClick={() => handleSelectChannel({
                                    channel_code: 'BCA_MANUAL',
                                    channel_name: 'Pembayaran Manual Melalui Bank BCA',
                                })}
                                className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-left"
                            >
                                <p className="font-bold text-gray-900">
                                    🏦 Pembayaran Manual Melalui Bank BCA
                                </p>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}