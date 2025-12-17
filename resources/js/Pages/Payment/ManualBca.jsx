import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

export default function ManualBca({ 
    orderId,
    trxId,
    billNo,
    amount,
    pricePerParticipant,
    registrationType,
    totalParticipants,
    participants,
    expiredAt,
}) {
    const [timeLeft, setTimeLeft] = useState('');
    const [copySuccess, setCopySuccess] = useState(false);

    // Dummy Bank Account
    const bankAccount = {
        bankName: 'BCA',
        accountNumber: '2610299540',
        accountName: 'AHD MEMBANGUN BERSAMA',
    };

    // WhatsApp Contact Person
    const waNumber = '6285942577643';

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

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    const handleCopyAccount = () => {
        navigator.clipboard.writeText(bankAccount.accountNumber);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };

    const handleUploadProof = () => {
        const message = `Halo, saya ingin mengirim bukti transfer untuk:%0A%0AOrder ID: ${orderId}%0ABill No: ${billNo}%0ATotal: ${formatCurrency(amount)}%0A%0ATerima kasih!`;
        window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
    };

    const getGenderLabel = (gender) => {
        return gender === 'male' ? 'Laki-laki' : 'Perempuan';
    };

    // Parse participants if it's string
    const parsedParticipants = typeof participants === 'string' 
        ? JSON.parse(participants) 
        : participants;

    return (
        <>
            <Head title="Pembayaran Manual BCA - Tahura Archery" />
            
            <div className="min-h-screen bg-gradient-to-br from-[#003d7a] via-[#0056a3] to-[#003d7a]">
                <div className="container mx-auto px-4 py-8 max-w-4xl">
                    
                    {/* Header with Logo */}
                    <div className="text-center mb-8">
                        <div className="inline-block bg-white rounded-3xl px-8 py-6 shadow-2xl mb-4">
                            <img 
                                src="/images/BCA.jpg" 
                                alt="BCA" 
                                className="h-16 w-auto mx-auto"
                            />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Transfer Manual</h2>
                        <p className="text-blue-100">Tahura Archery Huntventure 2025</p>
                    </div>

                    {/* Timer */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Selesaikan pembayaran dalam:</p>
                                <p className="text-3xl font-bold text-red-600">{timeLeft}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600 mb-1">Order ID:</p>
                                <p className="font-mono font-semibold text-[#003d7a]">{orderId}</p>
                            </div>
                        </div>
                    </div>

                    {/* Total Amount */}
                    <div className="bg-gradient-to-r from-[#003d7a] to-[#0056a3] rounded-2xl shadow-2xl p-6 mb-6 text-white border-4 border-white">
                        <p className="text-sm opacity-90 mb-2">Total Pembayaran</p>
                        <p className="text-4xl font-bold">{formatCurrency(amount)}</p>
                        <p className="text-sm opacity-75 mt-2">
                            {totalParticipants} Peserta × {formatCurrency(pricePerParticipant)}
                        </p>
                    </div>

                    {/* Bank Account Info */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6 border-t-4 border-[#003d7a]">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <span className="text-2xl">🏦</span>
                            Informasi Rekening
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Bank</p>
                                <p className="text-lg font-bold text-[#003d7a]">{bankAccount.bankName}</p>
                            </div>
                            
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Nomor Rekening</p>
                                <div className="flex items-center gap-3">
                                    <p className="text-2xl font-mono font-bold text-gray-900">
                                        {bankAccount.accountNumber}
                                    </p>
                                    <button
                                        onClick={handleCopyAccount}
                                        className="px-4 py-2 bg-[#003d7a] hover:bg-[#002855] text-white rounded-lg font-semibold transition-all active:scale-95 shadow-lg"
                                    >
                                        {copySuccess ? '✓ Tersalin' : 'Salin'}
                                    </button>
                                </div>
                            </div>
                            
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Atas Nama</p>
                                <p className="text-lg font-bold text-gray-900">{bankAccount.accountName}</p>
                            </div>
                        </div>
                    </div>

                    {/* Participants Detail */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <span className="text-2xl">👥</span>
                            Detail Peserta
                        </h3>
                        
                        <div className="space-y-4">
                            {parsedParticipants && parsedParticipants.map((participant, index) => (
                                <div key={index} className="border-l-4 border-[#003d7a] bg-blue-50 p-4 rounded-lg">
                                    <p className="font-bold text-gray-900 mb-2">
                                        Peserta {index + 1}
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <p className="text-gray-600">Nama:</p>
                                            <p className="font-semibold text-gray-900">{participant.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Jenis Kelamin:</p>
                                            <p className="font-semibold text-gray-900">
                                                {getGenderLabel(participant.gender)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Email:</p>
                                            <p className="font-semibold text-gray-900">{participant.email}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">No. HP:</p>
                                            <p className="font-semibold text-gray-900">{participant.phone}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Instructions */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <span className="text-2xl">📝</span>
                            Cara Pembayaran
                        </h3>
                        
                        <div className="space-y-3">
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    1
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Buka aplikasi BCA Mobile atau m-BCA</p>
                                    <p className="text-sm text-gray-600">Atau kunjungi ATM BCA terdekat</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    2
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Pilih menu Transfer</p>
                                    <p className="text-sm text-gray-600">Pilih transfer ke rekening BCA</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    3
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Masukkan nomor rekening</p>
                                    <p className="text-sm text-gray-600 font-mono">{bankAccount.accountNumber}</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    4
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Masukkan nominal transfer</p>
                                    <p className="text-sm text-[#003d7a] font-bold">{formatCurrency(amount)}</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    5
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Konfirmasi dan selesaikan transfer</p>
                                    <p className="text-sm text-gray-600">Simpan bukti transfer Anda</p>
                                </div>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="flex-shrink-0 w-8 h-8 bg-[#003d7a] text-white rounded-full flex items-center justify-center font-bold">
                                    6
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Kirim bukti transfer</p>
                                    <p className="text-sm text-gray-600">Klik tombol di bawah untuk kirim via WhatsApp</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Upload Button */}
                    <button 
                        onClick={handleUploadProof}
                        className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold text-xl rounded-xl shadow-2xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        <span className="text-2xl">📤</span>
                        KIRIM BUKTI TRANSFER VIA WHATSAPP
                    </button>

                    {/* Info Text */}
                    <div className="bg-blue-50 border-l-4 border-[#003d7a] rounded-lg p-4 mt-4">
                        <p className="text-sm text-gray-700 text-center flex items-center justify-center gap-2">
                            <span className="text-lg">ℹ️</span>
                            <span>
                                <strong>QR Code</strong> untuk Free Trial, Pengambilan Starter Kit, dan Registrasi Ulang akan dikirimkan setelah pembayaran terverifikasi
                            </span>
                        </p>
                    </div>

                    {/* Footer */}
                    <div className="text-center mt-8">
                        <p className="text-white text-sm">
                            © 2025 Tahura Archery Huntventure
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}