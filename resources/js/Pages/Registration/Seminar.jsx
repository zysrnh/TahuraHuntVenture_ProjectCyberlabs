import { Head, useForm, router } from "@inertiajs/react";
import z from "zod";
import React, { useState, useEffect, useRef } from 'react';

// Dummy data untuk clubs
const clubOptions = [
    { value: 'other', label: 'Lainnya (Isi Manual)' },
    { value: 'Umum', label: 'Umum' },
    { value: 'SAGENA ARCHERY Bireuen', label: 'SAGENA ARCHERY Bireuen' },
    { value: 'ARRAMY ARCHERY CLUB', label: 'ARRAMY ARCHERY CLUB' },
    { value: 'Jepun Bali Traditional Archery Community', label: 'Jepun Bali Traditional Archery Community' },
    { value: 'Yumiwa Free Style Archery Club', label: 'Yumiwa Free Style Archery Club' },
    { value: 'Balikpapan Archery Club', label: 'Balikpapan Archery Club' },
    { value: 'Beruang Madu Archery Club', label: 'Beruang Madu Archery Club' },
    { value: 'Intis Archery', label: 'Intis Archery' },
    { value: 'Orbit Archery Club', label: 'Orbit Archery Club' },
    { value: 'Sa\'ad Intis School Archery Club (SISAC)', label: 'Sa\'ad Intis School Archery Club (SISAC)' },
    { value: 'Sabili Archery Club', label: 'Sabili Archery Club' },
    { value: 'Bandung Archery', label: 'Bandung Archery' },
    { value: 'Pasopati ITB', label: 'Pasopati ITB' },
    { value: 'UKM Panahan UPI', label: 'UKM Panahan UPI' },
    { value: 'Vieneth Sport', label: 'Vieneth Sport' },
    { value: 'SOUTH BORNEO ARCHERY CLUB', label: 'SOUTH BORNEO ARCHERY CLUB' },
    { value: 'NFBS ANYER ARCHERY', label: 'NFBS ANYER ARCHERY' },
    { value: 'Perpani Banten', label: 'Perpani Banten' },
    { value: 'Adipati Archery Club', label: 'Adipati Archery Club' },
    { value: 'Alas Roban Archery Club', label: 'Alas Roban Archery Club' },
    { value: 'Wolio archery community', label: 'Wolio archery community' },
    { value: 'Baturaja Archery Club', label: 'Baturaja Archery Club' },
    { value: 'Banyumas Archery Team', label: 'Banyumas Archery Team' },
    { value: 'Bee Archery Training Center (BeAT Center)', label: 'Bee Archery Training Center (BeAT Center)' },
    { value: 'JINGGA ARCHERY CLUB', label: 'JINGGA ARCHERY CLUB' },
    { value: 'KPEA', label: 'KPEA' },
    { value: 'Sahabat Archery Club', label: 'Sahabat Archery Club' },
    { value: 'Trust Archery', label: 'Trust Archery' },
    { value: 'Ksatria Binjai Archery Club', label: 'Ksatria Binjai Archery Club' },
    { value: 'ASCI', label: 'ASCI' },
    { value: 'ASKAR KAUNI ARCHERY CLUB', label: 'ASKAR KAUNI ARCHERY CLUB' },
    { value: 'Bogor Archery Club', label: 'Bogor Archery Club' },
    { value: 'CIMAHPAR ARCHERY CLUB', label: 'CIMAHPAR ARCHERY CLUB' },
    { value: 'GOLDEN ARCHERY CLUB', label: 'GOLDEN ARCHERY CLUB' },
    { value: 'GREEN ARROW BOGOR ARCHERY SCHOOL', label: 'GREEN ARROW BOGOR ARCHERY SCHOOL' },
    { value: 'Kelas Memanah Bogor', label: 'Kelas Memanah Bogor' },
    { value: 'Pajajaran Archery', label: 'Pajajaran Archery' },
    { value: 'Qiefa Archery Club', label: 'Qiefa Archery Club' },
    { value: 'SAVANA ARCHERY CLUB', label: 'SAVANA ARCHERY CLUB' },
    { value: 'Sekolah Panahan Bogor Rimaya', label: 'Sekolah Panahan Bogor Rimaya' },
    { value: 'UKM Panahan IPB', label: 'UKM Panahan IPB' },
    { value: 'Al-Firdaus Archery Club', label: 'Al-Firdaus Archery Club' },
    { value: 'PKT Archery Club', label: 'PKT Archery Club' },
    { value: 'Archery Bukittinggi', label: 'Archery Bukittinggi' },
    { value: 'Kabuci Archery', label: 'Kabuci Archery' },
    { value: 'AR ROMYU CLUB', label: 'AR ROMYU CLUB' },
    { value: 'Danar Archery', label: 'Danar Archery' },
    { value: 'AL FATH ARCHERY CLUB', label: 'AL FATH ARCHERY CLUB' },
    { value: 'DSR ARCHERY CLUB', label: 'DSR ARCHERY CLUB' },
    { value: 'FIKAR ARCHERY CLUB', label: 'FIKAR ARCHERY CLUB' },
    { value: 'Flash Archery Club', label: 'Flash Archery Club' },
    { value: 'IBNU HAJAR ARCHERY CLUB', label: 'IBNU HAJAR ARCHERY CLUB' },
    { value: 'ISLAM MOVEMENT ARCHERY CLUB', label: 'ISLAM MOVEMENT ARCHERY CLUB' },
    { value: 'MATA ELANG ARCHERY DEPOK', label: 'MATA ELANG ARCHERY DEPOK' },
    { value: 'Q Archery club ( QAC )', label: 'Q Archery club ( QAC )' },
    { value: 'SABAQO ARCHERY CLUB', label: 'SABAQO ARCHERY CLUB' },
    { value: 'Smart Depok Archery School', label: 'Smart Depok Archery School' },
    { value: 'Pengcab Perpani Indramayu', label: 'Pengcab Perpani Indramayu' },
    { value: 'Archery Marinir Club', label: 'Archery Marinir Club' },
    { value: 'Bima Archery', label: 'Bima Archery' },
    { value: 'Blue Feather Archery', label: 'Blue Feather Archery' },
    { value: 'Daarut Tauhid Archery', label: 'Daarut Tauhid Archery' },
    { value: 'Focus Archery Center (FAC)', label: 'Focus Archery Center (FAC)' },
    { value: 'IBNU SINA ARCHERY CLUB', label: 'IBNU SINA ARCHERY CLUB' },
    { value: 'Jakarta Archery Club', label: 'Jakarta Archery Club' },
    { value: 'JAGAKARSA ARCHERY CLUB', label: 'JAGAKARSA ARCHERY CLUB' },
    { value: 'King\'s Archery', label: 'King\'s Archery' },
    { value: 'Komunitas Archery Lapangan  Banteng', label: 'Komunitas Archery Lapangan  Banteng' },
    { value: 'MAJELIS TAKLIM TELKOMSEL', label: 'MAJELIS TAKLIM TELKOMSEL' },
    { value: 'PP Perpani Pusat', label: 'PP Perpani Pusat' },
    { value: 'Sabiq Archery Club', label: 'Sabiq Archery Club' },
    { value: 'Sekolah Alam Indonesia Archery Club', label: 'Sekolah Alam Indonesia Archery Club' },
    { value: 'STAR Archery Jakarta', label: 'STAR Archery Jakarta' },
    { value: 'Taman Mini Archery Club', label: 'Taman Mini Archery Club' },
    { value: 'YISC Archery Club', label: 'YISC Archery Club' },
    { value: 'Archery And Horseback', label: 'Archery And Horseback' },
    { value: 'Perpani Jambi', label: 'Perpani Jambi' },
    { value: 'Perpani Jember Stadion Noto Hadi Negoro', label: 'Perpani Jember Stadion Noto Hadi Negoro' },
    { value: 'Sororities Archery Entire IAIN Jember (SAE IAIN JEMBER)', label: 'Sororities Archery Entire IAIN Jember (SAE IAIN JEMBER)' },
    { value: 'Tunas Muda Archery Club', label: 'Tunas Muda Archery Club' },
    { value: 'UNEJ Archery Club Eddy Suhan', label: 'UNEJ Archery Club Eddy Suhan' },
    { value: 'Klub Asto Joyo Archery (KAJA)', label: 'Klub Asto Joyo Archery (KAJA)' },
    { value: 'Pengcab Perpani', label: 'Pengcab Perpani' },
    { value: 'SMPN 2 Majalaya', label: 'SMPN 2 Majalaya' },
    { value: 'SMK Iptek Cilamaya', label: 'SMK Iptek Cilamaya' },
    { value: 'SMPN 6 Karawang Barat', label: 'SMPN 6 Karawang Barat' },
    { value: 'SMKN 1 Karawang', label: 'SMKN 1 Karawang' },
    { value: 'Komunitas Panahan Kebumen (KOMPAK)', label: 'Komunitas Panahan Kebumen (KOMPAK)' },
    { value: 'Univ. Negeri Singaperbangsa Karawang (Unsika)', label: 'Univ. Negeri Singaperbangsa Karawang (Unsika)' },
    { value: 'Perpani Kediri', label: 'Perpani Kediri' },
    { value: 'Jogja Archery School (JAS)', label: 'Jogja Archery School (JAS)' },
    { value: 'INTIS ARCHERY CLUB', label: 'INTIS ARCHERY CLUB' },
    { value: 'Temanggung Archery Club', label: 'Temanggung Archery Club' },
    { value: 'Tegal Archery Club', label: 'Tegal Archery Club' },
    { value: 'Sumbodro Archery Club', label: 'Sumbodro Archery Club' },
    { value: 'TASIK ARCHERY SCHOOL PROGRAM', label: 'TASIK ARCHERY SCHOOL PROGRAM' },
    { value: 'Abudzar Archery team', label: 'Abudzar Archery team' },
    { value: 'Fatih Archery', label: 'Fatih Archery' },
    { value: 'ULUL ALBAB ARCHERY SCHOOL', label: 'ULUL ALBAB ARCHERY SCHOOL' },
    { value: 'GURINDAM ARCHERY CLUB', label: 'GURINDAM ARCHERY CLUB' },
    { value: 'E-LONG archery club', label: 'E-LONG archery club' },
    { value: 'STAR ARCHERY CLUB', label: 'STAR ARCHERY CLUB' },
    { value: 'TANGSEL ARCHERY CLUB', label: 'TANGSEL ARCHERY CLUB' },
    { value: 'SMPN 8 Tangerang Selatan', label: 'SMPN 8 Tangerang Selatan' },
    { value: 'Sinar Cendikia SMP', label: 'Sinar Cendikia SMP' },
    { value: 'SMP Al Azhar 25 Pamulang', label: 'SMP Al Azhar 25 Pamulang' },
    { value: 'SMP GIS2 Serpong', label: 'SMP GIS2 Serpong' },
    { value: 'De Latinos BSD Masjid Al Aqsha', label: 'De Latinos BSD Masjid Al Aqsha' },
    { value: 'Ribath Archery Club', label: 'Ribath Archery Club' },
    { value: 'MAN Insan Cendikia', label: 'MAN Insan Cendikia' },
    { value: 'Kiem Archery Club', label: 'Kiem Archery Club' },
    { value: 'Kalapanah', label: 'Kalapanah' },
    { value: 'BSD Archery Club', label: 'BSD Archery Club' },
    { value: 'Brave Archery Bintaro', label: 'Brave Archery Bintaro' },
    { value: 'Diamond Futsal Centre', label: 'Diamond Futsal Centre' },
    { value: 'Arrahmah Archery Center', label: 'Arrahmah Archery Center' },
    { value: 'ARCHERY CLUB TRAINING & MOTIVATION', label: 'ARCHERY CLUB TRAINING & MOTIVATION' },
    { value: 'Archery Kabupaten Tangerang (Banten)', label: 'Archery Kabupaten Tangerang (Banten)' },
    { value: 'Sunnah Sport Club Archery', label: 'Sunnah Sport Club Archery' },
    { value: 'KENDILO ARCHERY CLUB', label: 'KENDILO ARCHERY CLUB' },
    { value: 'HMC (Horsebow Moeslems Community)', label: 'HMC (Horsebow Moeslems Community)' },
    { value: 'KPBI (Komunitas Panahan Berkuda Indonesia)', label: 'KPBI (Komunitas Panahan Berkuda Indonesia)' },
    { value: 'SMAN 3 Sumedang', label: 'SMAN 3 Sumedang' },
    { value: 'SMPN 1 Sumedang', label: 'SMPN 1 Sumedang' },
    { value: 'SMPN 4 Sumedang', label: 'SMPN 4 Sumedang' },
    { value: 'Batu Hijau Archery Club – BHAC', label: 'Batu Hijau Archery Club – BHAC' },
    { value: 'Master Archery Sukabumi', label: 'Master Archery Sukabumi' },
    { value: 'AL A\'RAF ARCHERY CLUB', label: 'AL A\'RAF ARCHERY CLUB' },
    { value: 'SMAC (Subulussalam Moslem Archery Club)', label: 'SMAC (Subulussalam Moslem Archery Club)' },
    { value: 'Perpani Kab. Subang', label: 'Perpani Kab. Subang' },
    { value: 'Subang Archery Club', label: 'Subang Archery Club' },
    { value: 'Sragen Archery Center', label: 'Sragen Archery Center' },
    { value: 'Kartasura Archery Surakarta', label: 'Kartasura Archery Surakarta' },
    { value: 'FASCHO ARCHERY CLUB', label: 'FASCHO ARCHERY CLUB' },
    { value: 'INDOOR ABU MU\'IZZA ARCHERY', label: 'INDOOR ABU MU\'IZZA ARCHERY' },
    { value: 'UNSERA', label: 'UNSERA' },
    { value: 'TAC (Teratai Archery Club)', label: 'TAC (Teratai Archery Club)' },
    { value: 'Semarang Archery School (SAS)', label: 'Semarang Archery School (SAS)' },
    { value: 'KOTA ARCHERY CLUB', label: 'KOTA ARCHERY CLUB' },
    { value: 'Flying eagle archery club', label: 'Flying eagle archery club' },
    { value: 'El Fatih Archery School', label: 'El Fatih Archery School' },
    { value: 'KARST', label: 'KARST' },
    { value: 'Mas archery', label: 'Mas archery' },
    { value: 'Elang Borneo Archery Club', label: 'Elang Borneo Archery Club' },
    { value: 'Universitas Islam Riau', label: 'Universitas Islam Riau' },
    { value: 'Sekolah Panahan Gendewa', label: 'Sekolah Panahan Gendewa' },
    { value: 'SARI ARCHERY CLUB', label: 'SARI ARCHERY CLUB' },
    { value: 'Riau Complex Archery Club', label: 'Riau Complex Archery Club' },
    { value: 'Pengkab Perpani Siak-Riau', label: 'Pengkab Perpani Siak-Riau' },
    { value: 'Harum Archery Club', label: 'Harum Archery Club' },
    { value: 'BEE STAR ARCHERY CLUB', label: 'BEE STAR ARCHERY CLUB' },
    { value: 'Siantar Moeslem Archery Community (SMAC)', label: 'Siantar Moeslem Archery Community (SMAC)' },
    { value: 'Perpani pemalang', label: 'Perpani pemalang' },
    { value: 'KPPN Pematang Siantar jalan Rajamin Purba.', label: 'KPPN Pematang Siantar jalan Rajamin Purba.' },
    { value: 'Assalaam Archery Club', label: 'Assalaam Archery Club' },
    { value: 'Cendikia Archery Team – Pati', label: 'Cendikia Archery Team – Pati' },
    { value: 'Satria Welirang Archery', label: 'Satria Welirang Archery' },
    { value: 'Master Archery Club', label: 'Master Archery Club' },
    { value: 'Perpani Biak', label: 'Perpani Biak' },
    { value: 'Pati Archery Club', label: 'Pati Archery Club' },
    { value: 'Palembang Archery Club', label: 'Palembang Archery Club' },
    { value: 'Jakabaring', label: 'Jakabaring' },
    { value: 'PALANGKA ARCHERY CLUB', label: 'PALANGKA ARCHERY CLUB' },
    { value: 'Baturaja Archery Club (BAC)', label: 'Baturaja Archery Club (BAC)' },
    { value: 'PERPANI KAB OKU', label: 'PERPANI KAB OKU' },
    { value: 'NASSH (Nganjuk Archery Srikandi ScHool)', label: 'NASSH (Nganjuk Archery Srikandi ScHool)' },
    { value: 'Ksatria Johor', label: 'Ksatria Johor' },
    { value: 'Lunar Archery', label: 'Lunar Archery' },
    { value: 'ATC USU (Archery Training Club)/ UKM Panahan Universitas Sumatera utara', label: 'ATC USU (Archery Training Club)/ UKM Panahan Universitas Sumatera utara' },
    { value: 'Arrihu Archery (Klub Panahan Muslim)', label: 'Arrihu Archery (Klub Panahan Muslim)' },
    { value: 'CPMA Archery (Club Panahan Mataram Archery)', label: 'CPMA Archery (Club Panahan Mataram Archery)' },
    { value: 'MALINAU ARCHERY CLUB', label: 'MALINAU ARCHERY CLUB' },
    { value: 'Winners Archery', label: 'Winners Archery' },
    { value: 'Perkasa Archery', label: 'Perkasa Archery' },
    { value: 'Jabal Uhud Archery Club Malang SMKN 9 Malang & Balai RW X', label: 'Jabal Uhud Archery Club Malang SMKN 9 Malang & Balai RW X' },
    { value: 'NUSANTARA ARCHERY CLUB', label: 'NUSANTARA ARCHERY CLUB' },
    { value: 'SSArchery', label: 'SSArchery' },
    { value: 'RAC Antang', label: 'RAC Antang' },
    { value: 'Fakultas ilmu keolahragaan UNM Bat-banteng ( Pengprov Perpani Sul-sel)', label: 'Fakultas ilmu keolahragaan UNM Bat-banteng ( Pengprov Perpani Sul-sel)' },
    { value: 'Magelang Archery Club', label: 'Magelang Archery Club' },
    { value: 'Klub Panahan Blaburan', label: 'Klub Panahan Blaburan' },
    { value: 'Dinas pemuda dan olahraga kota Magelang', label: 'Dinas pemuda dan olahraga kota Magelang' },
    { value: 'Madiun Archery', label: 'Madiun Archery' },
    { value: 'Dzunnurain Archery Club', label: 'Dzunnurain Archery Club' },
    { value: 'Dakota archery sunnah sport.', label: 'Dakota archery sunnah sport.' },
    { value: 'Sultan Iskandar Muda Panahan Klub', label: 'Sultan Iskandar Muda Panahan Klub' },
    { value: 'Perpani Provinsi Lampung', label: 'Perpani Provinsi Lampung' },
    { value: 'Robin Hood Lampung', label: 'Robin Hood Lampung' },
    { value: 'Perpani Lampung Utara', label: 'Perpani Lampung Utara' },
    { value: 'Archery Club of Bandar Lampung', label: 'Archery Club of Bandar Lampung' },
    { value: 'Lamandau Archery Club', label: 'Lamandau Archery Club' },
    { value: 'Perpani Kab Kulon Progo Siliran', label: 'Perpani Kab Kulon Progo Siliran' },
    { value: 'StAr C (Stabat Archery Club)', label: 'StAr C (Stabat Archery Club)' },
];

const bowCategoryOptions = [
    { value: 'compound', label: 'Compound Bow' },
    { value: 'recurve', label: 'Recurve Bow' },
    { value: 'composite', label: 'Composite Bow' },
    { value: 'wooden', label: 'Wooden Bow (Traditional)' },
    { value: 'horsebow', label: 'Horsebow (Traditional)' },
];


// Data provinsi Indonesia
const indonesiaProvinces = [
    'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi', 'Sumatera Selatan',
    'Bengkulu', 'Lampung', 'Kepulauan Bangka Belitung', 'Kepulauan Riau', 'DKI Jakarta',
    'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten', 'Bali',
    'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Kalimantan Barat', 'Kalimantan Tengah',
    'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara', 'Sulawesi Utara',
    'Sulawesi Tengah', 'Sulawesi Selatan', 'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat',
    'Maluku', 'Maluku Utara', 'Papua Barat', 'Papua', 'Papua Tengah', 'Papua Pegunungan',
    'Papua Selatan', 'Papua Barat Daya'
];

const shirtSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];


//sukese
const SuccessModal = ({ isOpen, onClose }) => {
    const [isAnimating, setIsAnimating] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => setIsAnimating(true), 10);
            setTimeout(() => setShowConfetti(true), 300);
        } else {
            setIsAnimating(false);
            setShowConfetti(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50">
            {/* Animated Background */}
            <div
                className={`fixed inset-0 transition-all duration-700 ${isAnimating ? "opacity-100" : "opacity-0"}`}
                style={{
                    background: 'linear-gradient(135deg, #00A859 0%, #00D66E 50%, #00A859 100%)',
                    backgroundSize: '200% 200%',
                    animation: isAnimating ? 'gradientShift 3s ease infinite' : 'none'
                }}
            />

            {/* Confetti Effect */}
            {showConfetti && (
                <div className="fixed inset-0 pointer-events-none overflow-hidden">
                    {[...Array(30)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-3 h-3 rounded-full animate-confetti"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: '-10%',
                                backgroundColor: ['#FFD700', '#FFA500', '#FF69B4', '#87CEEB', '#FFFFFF'][Math.floor(Math.random() * 5)],
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${2 + Math.random() * 2}s`
                            }}
                        />
                    ))}
                </div>
            )}

            <div className="flex items-center justify-center min-h-screen p-4 relative overflow-y-auto">
                <div className={`relative transform transition-all duration-700 max-w-xl w-full my-8 ${isAnimating ? "scale-100 opacity-100 translate-y-0" : "scale-90 opacity-0 translate-y-10"}`}>

                    {/* Main Card */}
                    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

                        {/* Header Section with Icon */}
                        <div className="relative bg-gradient-to-br from-green-400 to-emerald-500 pt-12 pb-8 px-8">
                            {/* Decorative circles */}
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>

                            <div className="relative text-center">
                                {/* Success Icon */}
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
                                        <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">
                                            1
                                        </div>
                                        <div className="flex-1 pt-0.5">
                                            <p className="text-gray-700 font-medium text-sm">QR Code akan dikirim ke WhatsApp dalam beberapa menit</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">
                                            2
                                        </div>
                                        <div className="flex-1 pt-0.5">
                                            <p className="text-gray-700 font-medium text-sm">Simpan QR Code untuk check-in saat acara</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 items-start">
                                        <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold shadow-md text-sm">
                                            3
                                        </div>
                                        <div className="flex-1 pt-0.5">
                                            <p className="text-gray-700 font-medium text-sm">Join grup WhatsApp untuk info terbaru</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* WhatsApp CTA */}
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 mb-4">
                                <button
                                    onClick={() => {
                                        window.open('https://chat.whatsapp.com/C82cjaZBm5V5N4iiwhELrS?mode=wwt', '_blank');
                                        onClose();
                                    }}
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
                                <button
                                    onClick={onClose}
                                    className="text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors inline-flex items-center gap-2 px-6 py-2 rounded-lg hover:bg-gray-100"
                                >
                                    <span>Tutup</span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes gradientShift {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }
                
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
                
                .animate-confetti {
                    animation: confetti 3s ease-in forwards;
                }
            `}</style>
        </div>
    );
};
// Input Field Component
const InputField = ({ label, name, value, onChange, error, type = 'text', ...props }) => (
    <div>
        <label className="block text-sm font-bold text-gray-300 mb-2">{label}</label>
        <input
            type={type}
            name={name}
            value={value || ''}
            onChange={onChange}
            className={`w-full px-4 py-3 border-2 ${error ? 'border-red-400 bg-red-900/20' : 'border-slate-600 bg-slate-800'} rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all shadow-sm hover:border-slate-500 text-white placeholder-gray-500`}
            {...props}
        />
        {error && (
            <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
            </p>
        )}
    </div>
);

// Select Field Component
const SelectField = ({ label, name, value, onChange, error, options, ...props }) => (
    <div>
        <label className="block text-sm font-bold text-gray-300 mb-2">{label}</label>
        <select
            name={name}
            value={value || ''}
            onChange={onChange}
            className={`w-full px-4 py-3 border-2 ${error ? 'border-red-400 bg-red-900/20' : 'border-slate-600 bg-slate-800'} rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all shadow-sm hover:border-slate-500 text-white`}
            {...props}
        >
            <option value="" className="bg-slate-800">Pilih {label}</option>
            {options.map((option) => (
                <option key={option.value} value={option.value} className="bg-slate-800">
                    {option.label}
                </option>
            ))}
        </select>
        {error && (
            <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
            </p>
        )}
    </div>
);

// Searchable Club Select Component
const SearchableClubSelect = ({ label, name, value, onChange, error, options }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [filteredOptions, setFilteredOptions] = useState(options);
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const filtered = options.filter(opt =>
            opt.label.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredOptions(filtered);
    }, [searchTerm, options]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (selectedOption) => {
        onChange({ target: { name, value: selectedOption.value } });
        setSearchTerm('');
        setIsOpen(false);
    };

    const getDisplayValue = () => {
        if (isOpen) return searchTerm;
        const selected = options.find(opt => opt.value === value);
        return selected ? selected.label : '';
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">
                {label}
            </label>
            <div className="relative">
                <input
                    ref={inputRef}
                    type="text"
                    value={getDisplayValue()}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={`Cari ${label}...`}
                    className={`w-full px-3 sm:px-4 py-2 sm:py-3 pr-10 border ${error ? 'border-red-400' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all focus:scale-[1.01] text-sm`}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {isOpen && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-300 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleSelect(option)}
                                    className={`px-3 sm:px-4 py-2 sm:py-3 hover:bg-green-50 cursor-pointer transition-all border-b border-gray-100 last:border-0 text-sm ${value === option.value ? 'bg-green-100 font-semibold' : ''
                                        }`}
                                >
                                    {option.label}
                                </div>
                            ))
                        ) : (
                            <div className="px-3 sm:px-4 py-2 sm:py-3 text-gray-400 text-center text-sm">
                                Tidak ditemukan
                            </div>
                        )}
                    </div>
                )}
            </div>

            {error && (
                <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out] flex items-center gap-1">
                    <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
};
// Radio Button Component
const RadioGroup = ({ label, name, value, onChange, options, error }) => (
    <div>
        <label className="block text-sm font-bold text-gray-300 mb-3">{label}</label>
        <div className="flex gap-3">
            {options.map((option) => (
                <label key={option.value} className={`flex-1 cursor-pointer transition-all ${value === option.value ? 'transform scale-105' : ''}`}>
                    <div className={`relative p-4 rounded-xl border-2 transition-all ${value === option.value
                        ? 'border-orange-500 bg-gradient-to-br from-orange-900 to-red-900 shadow-lg shadow-orange-500/30'
                        : 'border-slate-600 bg-slate-700 hover:border-orange-400 hover:bg-slate-600'
                        }`}>
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={onChange}
                            className="sr-only"
                        />
                        <div className="flex items-center justify-center">
                            <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center transition-all ${value === option.value ? 'border-orange-500 bg-orange-500' : 'border-gray-400'
                                }`}>
                                {value === option.value && (
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                            </div>
                            <span className={`font-semibold transition-colors ${value === option.value ? 'text-white' : 'text-gray-300'
                                }`}>{option.label}</span>
                        </div>
                    </div>
                </label>
            ))}
        </div>
        {error && (
            <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
            </p>
        )}
    </div>
);

// Participant Card Component
const ParticipantCard = ({ index, data, onChange, onRemove, errors, isMainParticipant }) => (
    <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl p-6 border-2 border-slate-600 relative shadow-lg hover:shadow-xl hover:border-orange-500/50 transition-all">
        {!isMainParticipant && (
            <button
                type="button"
                onClick={onRemove}
                className="absolute top-4 right-4 text-red-400 hover:text-red-300 bg-red-900/50 hover:bg-red-900 rounded-full p-2 transition-all"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        )}

        <div className="flex items-center gap-3 mb-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isMainParticipant
                ? 'bg-gradient-to-br from-orange-500 to-red-500'
                : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                } shadow-lg`}>
                <span className="text-xl font-black text-white">{index + 1}</span>
            </div>
            <div>
                <h3 className="text-lg font-black text-white">
                    {isMainParticipant ? 'PESERTA UTAMA' : `👥 Peserta ${index + 1}`}
                </h3>
                <p className="text-xs text-gray-400">
                    {isMainParticipant ? 'Data kontak utama' : 'Data peserta tambahan'}
                </p>
            </div>
        </div>

        <div className="space-y-5">
            <InputField
                label="Nama Lengkap"
                name={`participants.${index}.name`}
                value={data.name}
                onChange={onChange}
                error={errors?.[`participants.${index}.name`]}
                placeholder="Masukkan nama lengkap"
            />

            <InputField
                label="No WhatsApp"
                name={`participants.${index}.phone`}
                value={data.phone}
                onChange={onChange}
                type="tel"
                error={errors?.[`participants.${index}.phone`]}
                placeholder="0812xxxxxxxx"
            />

            <SelectField
                label="Asal Club"
                name={`participants.${index}.club`}
                value={data.club}
                onChange={onChange}
                options={clubOptions}
                error={errors?.[`participants.${index}.club`]}
            />

            <RadioGroup
                label="Jenis Kelamin"
                name={`participants.${index}.gender`}
                value={data.gender}
                onChange={onChange}
                options={[
                    { value: 'male', label: 'Laki-laki' },
                    { value: 'female', label: 'Perempuan' }
                ]}
                error={errors?.[`participants.${index}.gender`]}
            />

            <SearchableSelect
                label="Domisili"
                name={`participants.${index}.domicile`}
                value={data.domicile}
                onChange={onChange}
                options={indonesiaProvinces}
                error={errors?.[`participants.${index}.domicile`]}
            />

            <InputField
                label="Tanggal Lahir"
                name={`participants.${index}.birth_date`}
                value={data.birth_date}
                onChange={onChange}
                type="date"
                error={errors?.[`participants.${index}.birth_date`]}
            />

            <SelectField
                label="Ukuran Baju"
                name={`participants.${index}.shirt_size`}
                value={data.shirt_size}
                onChange={onChange}
                options={shirtSizes.map(size => ({ value: size, label: size }))}
                error={errors?.[`participants.${index}.shirt_size`]}
            />
            <SelectField
                label="Kategori Busur"
                name={`participants.${index}.bow_category`}
                value={data.bow_category}
                onChange={onChange}
                options={bowCategoryOptions}
                error={errors?.[`participants.${index}.bow_category`]}
            />
        </div>
    </div>
);

// Button Component
const Button = ({ children, processing, type = "submit", onClick }) => (
    <button
        type={type}
        onClick={onClick}
        disabled={processing}
        className={`w-full flex justify-center items-center py-4 px-6 border-2 border-transparent rounded-xl text-lg font-black text-white transition-all shadow-lg ${processing
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 hover:shadow-2xl transform hover:scale-105'
            }`}
    >
        {processing ? (
            <>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                Memproses...
            </>
        ) : children}
    </button>
);

// Intro Splash Component - Responsive
// Intro Splash Component - Responsive
const IntroSplash = ({ onComplete }) => {
    const [fadeOut, setFadeOut] = useState(false);
    const [logoScale, setLogoScale] = useState(false);

    useEffect(() => {
        setTimeout(() => setLogoScale(true), 100);

        const timer = setTimeout(() => {
            setFadeOut(true);
            setTimeout(onComplete, 800);
        }, 3000);

        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-800 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
            style={{
                backgroundImage: 'url(/images/Hutan1.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
            }}>

            {/* Logo Tahura - Top Left */}
            <div className="absolute top-4 sm:top-6 lg:top-8 left-4 sm:left-6 lg:left-8 z-20">
                <div className={`transition-all duration-1000 ${logoScale ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoTahura.png"
                        alt="Tahura Logo"
                        className="h-14 w-14 sm:h-20 sm:w-20 lg:h-28 lg:w-28 object-contain filter drop-shadow-2xl"
                    />
                </div>
            </div>

            {/* Logo Perpani & BACS - Top Right */}
            <div className="absolute top-4 sm:top-6 lg:top-8 right-4 sm:right-6 lg:right-8 z-20 flex items-center gap-2 sm:gap-3 lg:gap-6">
                <div className={`transition-all duration-1000 ${logoScale ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoPerpani.png"
                        alt="Perpani Logo"
                        className="h-10 w-10 sm:h-14 sm:w-14 lg:h-24 lg:w-24 object-contain filter drop-shadow-2xl"
                    />
                </div>
                <div className={`transition-all duration-1000 delay-100 ${logoScale ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoBACS.png"
                        alt="BACS Logo"
                        className="h-12 w-12 sm:h-16 sm:w-16 lg:h-28 lg:w-28 object-contain filter drop-shadow-2xl"
                    />
                </div>
            </div>

            {/* Center Content - Logo TahuraPutih */}
            <div className="text-center px-4 sm:px-8 relative z-10">
                <div className={`transition-all duration-1000 delay-300 ${logoScale ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <img
                        src="/images/TahuraPutih.png"
                        alt="Tahura Archery Huntventure"
                        className="mx-auto max-w-[120px] sm:max-w-[180px] lg:max-w-[260px] w-full h-auto object-contain filter drop-shadow-2xl"
                    />
                </div>

                {/* Loading Dots */}
                <div className={`mt-6 sm:mt-8 lg:mt-12 transition-all duration-1000 delay-500 ${logoScale ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="flex justify-center gap-2 sm:gap-3">
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-bounce drop-shadow-lg" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-bounce drop-shadow-lg" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-bounce drop-shadow-lg" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
            </div>

            {/* Bottom Copyright */}
            <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-0 right-0 text-center z-10 px-4">
                <p className={`text-white text-xs sm:text-sm font-semibold drop-shadow-lg transition-all duration-1000 delay-700 ${logoScale ? 'opacity-100' : 'opacity-0'}`} style={{ textShadow: '1px 1px 2px sm:2px sm:2px 4px rgba(0,0,0,0.8)' }}>
                    Copyright 2025 © Tahura Archery Huntventure
                </p>
            </div>
        </div>
    );
};
// Registration Splash Component
const RegistrationSplash = ({ onRegister }) => {
    const [fadeIn, setFadeIn] = useState(false);
    const [buttonScale, setButtonScale] = useState(false);

    useEffect(() => {
        setTimeout(() => setFadeIn(true), 100);
        setTimeout(() => setButtonScale(true), 600);
    }, []);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{
                backgroundImage: 'url(/images/RegisTAM.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
            }}
        >

            {/* Logo Tahura - Top Left */}
            <div className="absolute top-4 sm:top-6 lg:top-8 left-4 sm:left-6 lg:left-8 z-20">
                <div className={`transition-all duration-1000 ${fadeIn ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoTahura.png"
                        alt="Tahura Logo"
                        className="h-14 w-14 sm:h-20 sm:w-20 lg:h-28 lg:w-28 object-contain filter drop-shadow-2xl"
                    />
                </div>
            </div>

            {/* Logo Perpani & BACS - Top Right */}
            <div className="absolute top-4 sm:top-6 lg:top-8 right-4 sm:right-6 lg:right-8 z-20 flex items-center gap-2 sm:gap-3 lg:gap-6">
                <div className={`transition-all duration-1000 ${fadeIn ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoPerpani.png"
                        alt="Perpani Logo"
                        className="h-10 w-10 sm:h-14 sm:w-14 lg:h-24 lg:w-24 object-contain filter drop-shadow-2xl"
                    />
                </div>
                <div className={`transition-all duration-1000 delay-100 ${fadeIn ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                    <img
                        src="/images/LogoBACS.png"
                        alt="BACS Logo"
                        className="h-12 w-12 sm:h-16 sm:w-16 lg:h-28 lg:w-28 object-contain filter drop-shadow-2xl"
                    />
                </div>
            </div>

            {/* Center Content with Button */}
            <div className="text-center px-4 sm:px-8 relative z-10">
                <div className={`transition-all duration-1000 transform ${buttonScale ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
                    <button
                        onClick={onRegister}
                        className="bg-yellow-300 hover:bg-yellow-400 text-black font-bold text-lg sm:text-2xl lg:text-3xl py-3 sm:py-4 lg:py-6 px-8 sm:px-16 lg:px-20 rounded-lg sm:rounded-xl lg:rounded-2xl shadow-xl sm:shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-yellow-500/50 active:scale-95"
                        style={{
                            textShadow: '1px 1px 2px rgba(0,0,0,0.2)'
                        }}
                    >
                        REGISTRASI
                    </button>
                </div>
            </div>

            {/* Bottom Copyright */}
            <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-0 right-0 text-center z-10 px-4">
                <p className={`text-white text-xs sm:text-sm font-semibold drop-shadow-lg transition-all duration-1000 delay-300 ${fadeIn ? 'opacity-100' : 'opacity-0'}`} style={{ textShadow: '1px 1px 2px sm:2px sm:2px 4px rgba(0,0,0,0.8)' }}>
                    Copyright 2025 © Tahura Archery Huntventure
                </p>
            </div>
        </div>
    );
};
// Main Content Component
// Main Content Component
const MainContent = ({ isVisible, data, setData, post, processing, errors, reset, clearErrors, onSuccess }) => {
    const [localErrors, setLocalErrors] = useState({});
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showRegistrationType, setShowRegistrationType] = useState(true);

    const participants = data.participants || [{
        name: '',
        phone: '',
        club: '',
        club_manual: '',
        gender: '',
        domicile: '',
        birth_date: '2012-01-01',
        shirt_size: '',
        bow_category: '',
        has_bow: ''
    }];

    const getBackgroundImage = () => {
        if (showRegistrationType) {
            return '/images/GrupPanah.jpg';
        }
        return data.registration_type === 'individual' ? '/images/PeroranganPanah.jpg' : '/images/RegisGrup.jpg';
    };

    const updateParticipants = (newParticipants) => {
        setData('participants', newParticipants);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.startsWith('participants.')) {
            const [, indexStr, field] = name.split('.');
            const index = parseInt(indexStr);

            const newParticipants = [...participants];
            newParticipants[index] = {
                ...newParticipants[index],
                [field]: value
            };
            updateParticipants(newParticipants);

            if (localErrors[name]) {
                setLocalErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[name];
                    return newErrors;
                });
            }
        } else {
            setData(name, value);

            if (name === 'registration_type') {
                updateParticipants([{
                    name: '',
                    phone: '',
                    club: '',
                    club_manual: '',
                    gender: '',
                    domicile: '',
                    birth_date: '2012-01-01',
                    shirt_size: '',
                    bow_category: '',
                    has_bow: ''
                }]);
                setShowRegistrationType(false);
            }

            if (localErrors[name]) {
                setLocalErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[name];
                    return newErrors;
                });
            }
        }
    };

    const addParticipant = () => {
        if (participants.length < 5) {
            updateParticipants([...participants, {
                name: '',
                phone: '',
                club: '',
                club_manual: '',
                gender: '',
                domicile: '',
                birth_date: '2012-01-01',
                shirt_size: '',
                bow_category: '',
                has_bow: ''
            }]);
        }
    };

    const removeParticipant = (index) => {
        updateParticipants(participants.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!data.registration_type) {
            newErrors.registration_type = 'Tipe registrasi wajib dipilih';
        }

        participants.forEach((participant, index) => {
            if (!participant.name) {
                newErrors[`participants.${index}.name`] = 'Nama wajib diisi';
            }
            if (!participant.phone) {
                newErrors[`participants.${index}.phone`] = 'No WhatsApp wajib diisi';
            }
            if (!participant.club) {
                newErrors[`participants.${index}.club`] = 'Asal club wajib dipilih';

                if (participant.club === 'other' && !participant.club_manual) {
                    newErrors[`participants.${index}.club_manual`] = 'Nama club wajib diisi';
                }
            }
            if (!participant.gender) {
                newErrors[`participants.${index}.gender`] = 'Jenis kelamin wajib dipilih';
            }
            if (!participant.domicile) {
                newErrors[`participants.${index}.domicile`] = 'Domisili wajib diisi';
            }
            if (!participant.birth_date) {
                newErrors[`participants.${index}.birth_date`] = 'Tanggal lahir wajib diisi';
            }
            if (!participant.shirt_size) {
                newErrors[`participants.${index}.shirt_size`] = 'Ukuran baju wajib dipilih';
            }
            if (!participant.bow_category) {
                newErrors[`participants.${index}.bow_category`] = 'Kategori busur wajib dipilih';
            }
        });

        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

const [isRedirecting, setIsRedirecting] = useState(false);
const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  console.log("📤 Submitting to prepare checkout (Faspay)...", {
    participants_count: participants.length,
    registration_type: data.registration_type,
  });

  try {
    setIsRedirecting(true); // 🧩 Tambahkan ini

    const response = await axios.post("/form/prepare-checkout", {
      registration_type: data.registration_type,
      participants: participants,
    });

    console.log("✅ Response from backend:", response.data);

    if (response.data?.redirect_url) {
      const redirectUrl = response.data.redirect_url.replace('http://127.0.0.1:8000', '');
      console.log("🔗 Navigating to:", redirectUrl);
      router.visit(redirectUrl); // navigasi ke checkout
    } else {
      router.visit("/payment/checkout");
    }
  } catch (error) {
    console.error("❌ Error during Faspay submission:", error);
    if (error.response?.data?.errors) {
      setLocalErrors(error.response.data.errors);
    } else {
      alert("Terjadi kesalahan: " + (error.message || "Unknown error"));
    }
  } finally {
    console.log("🏁 Request finished");
    setIsRedirecting(false); // 🧩 Tambahkan ini
  }
};




    const allErrors = { ...errors, ...localErrors };

    if (showRegistrationType) {
        return (
            <div className={`min-h-screen transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                <div className="flex flex-col lg:flex-row h-screen">
                    {/* Background Image - Desktop */}
                    <div
                        className="hidden lg:block lg:w-1/2 relative"
                        style={{
                            backgroundImage: `url(${getBackgroundImage()})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    >
                        <div className="absolute inset-0 bg-black/20"></div>

                        {/* Logo Section - Desktop */}
                        <div className="absolute top-6 left-6 sm:top-8 sm:left-8 z-10">
                            <img
                                src="/images/LogoTahura.png"
                                alt="Tahura"
                                className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 object-contain animate-[fadeInDown_0.8s_ease-out] flex-shrink-0"
                            />
                        </div>

                        {/* Logo Perpani & BACS - Top Right */}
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

                        {/* Footer Text */}
                        <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 text-white z-10 animate-[fadeInUp_0.8s_ease-out_0.6s_both]">
                            <p className="text-xs sm:text-sm font-semibold drop-shadow-lg">
                                Copyright 2025 © Tahura Archery Huntventure
                            </p>
                        </div>
                    </div>

                    {/* Form Section */}
                    <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-4 sm:p-6 lg:p-8 min-h-screen lg:min-h-auto">
                        <div className="w-full max-w-md animate-[fadeIn_0.8s_ease-out]">
                            {/* Logo Section - Mobile */}
                            <div className="flex justify-center items-center gap-2 sm:gap-3 mb-6 sm:mb-8 lg:hidden flex-wrap">
                                <img
                                    src="/images/LogoTahura.png"
                                    alt="Tahura"
                                    className="h-10 w-10 sm:h-14 sm:w-14 object-contain animate-[bounceIn_0.6s_ease-out]"
                                />
                                <img
                                    src="/images/LogoPerpani.png"
                                    alt="Perpani"
                                    className="h-12 w-12 sm:h-16 sm:w-16 object-contain animate-[bounceIn_0.6s_ease-out_0.1s_both]"
                                />
                                <img
                                    src="/images/LogoBACS.png"
                                    alt="BACS"
                                    className="h-10 w-10 sm:h-14 sm:w-14 object-contain animate-[bounceIn_0.6s_ease-out_0.2s_both]"
                                />
                            </div>

                            {/* Header */}
                            <div className="mb-6 sm:mb-8 animate-[slideInLeft_0.6s_ease-out]">
                                <button
                                    onClick={() => window.location.reload()}
                                    className="flex items-center gap-2 text-green-600 font-semibold mb-3 sm:mb-4 hover:text-green-700 transition-all hover:translate-x-[-4px]"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Registrasi</h2>
                                <p className="text-sm sm:text-base text-gray-600">Lengkapi form di bawah ini untuk registrasi</p>
                            </div>

                            {/* Options */}
                            <div className="space-y-3 sm:space-y-4">
                                <label className="block animate-[slideInRight_0.6s_ease-out_0.2s_both]">
                                    <input
                                        type="radio"
                                        name="registration_type"
                                        value="individual"
                                        checked={data.registration_type === 'individual'}
                                        onChange={handleChange}
                                        className="sr-only peer"
                                    />
                                    <div
                                        onClick={() => {
                                            if (data.registration_type === 'individual') {
                                                setShowRegistrationType(false);
                                            }
                                        }}
                                        className="flex items-center gap-3 p-3 sm:p-4 border-2 rounded-lg cursor-pointer peer-checked:border-green-500 peer-checked:bg-green-50 hover:border-gray-400 transition-all hover:scale-[1.02] hover:shadow-md"
                                    >
                                        <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 peer-checked:border-green-500 peer-checked:bg-green-500 flex items-center justify-center transition-all">
                                            {data.registration_type === 'individual' && (
                                                <div className="w-2 h-2 bg-white rounded-full animate-[scaleIn_0.3s_ease-out]"></div>
                                            )}
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base text-gray-700">Individu</span>
                                    </div>
                                </label>

                                <label className="block animate-[slideInRight_0.6s_ease-out_0.3s_both]">
                                    <input
                                        type="radio"
                                        name="registration_type"
                                        value="group"
                                        checked={data.registration_type === 'group'}
                                        onChange={handleChange}
                                        className="sr-only peer"
                                    />
                                    <div
                                        onClick={() => {
                                            if (data.registration_type === 'group') {
                                                setShowRegistrationType(false);
                                            }
                                        }}
                                        className="flex items-center gap-3 p-3 sm:p-4 border-2 rounded-lg cursor-pointer peer-checked:border-green-500 peer-checked:bg-green-50 hover:border-gray-400 transition-all hover:scale-[1.02] hover:shadow-md"
                                    >
                                        <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 peer-checked:border-green-500 peer-checked:bg-green-500 flex items-center justify-center transition-all">
                                            {data.registration_type === 'group' && (
                                                <div className="w-2 h-2 bg-white rounded-full animate-[scaleIn_0.3s_ease-out]"></div>
                                            )}
                                        </div>
                                        <span className="font-semibold text-sm sm:text-base text-gray-700">Group</span>
                                    </div>
                                </label>
                            </div>

                            {allErrors.registration_type && (
                                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-red-600 text-center animate-[shake_0.5s_ease-out]">{allErrors.registration_type}</p>
                            )}
                        </div>
                    </div>
                </div>

                <style>{`
                    @keyframes fadeInDown {
                        from {
                            opacity: 0;
                            transform: translateY(-20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    @keyframes fadeInUp {
                        from {
                            opacity: 0;
                            transform: translateY(20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes slideInLeft {
                        from {
                            opacity: 0;
                            transform: translateX(-30px);
                        }
                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                    @keyframes slideInRight {
                        from {
                            opacity: 0;
                            transform: translateX(30px);
                        }
                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                    @keyframes bounceIn {
                        0% {
                            opacity: 0;
                            transform: scale(0.3);
                        }
                        50% {
                            opacity: 1;
                            transform: scale(1.05);
                        }
                        70% {
                            transform: scale(0.9);
                        }
                        100% {
                            transform: scale(1);
                        }
                    }
                    @keyframes scaleIn {
                        from {
                            transform: scale(0);
                        }
                        to {
                            transform: scale(1);
                        }
                    }
                    @keyframes shake {
                        0%, 100% { transform: translateX(0); }
                        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                        20%, 40%, 60%, 80% { transform: translateX(5px); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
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

                    {/* Logo Section - Desktop */}
                    <div className="absolute top-6 left-6 sm:top-8 sm:left-8 z-10">
                        <img
                            src="/images/LogoTahura.png"
                            alt="Tahura"
                            className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28 object-contain animate-[fadeInDown_0.8s_ease-out] flex-shrink-0"
                        />
                    </div>

                    {/* Logo Perpani & BACS - Top Right */}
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

                    {/* Footer Text */}
                    <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 text-white z-10 animate-[fadeInUp_0.8s_ease-out_0.6s_both]">
                        <p className="text-xs sm:text-sm font-semibold drop-shadow-lg">
                            Copyright 2025 © Tahura Archery Huntventure
                        </p>
                    </div>
                </div>

                {/* Form Section */}
                <div className="w-full lg:w-1/2 bg-white">
                    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto w-full">
                        {/* Logo Section - Mobile */}
                        <div className="flex justify-center items-center gap-2 sm:gap-3 mb-6 sm:mb-8 lg:hidden flex-wrap">
                            <img
                                src="/images/LogoTahura.png"
                                alt="Tahura"
                                className="h-8 w-8 sm:h-10 sm:w-10 object-contain animate-[bounceIn_0.6s_ease-out]"
                            />
                            <img
                                src="/images/LogoPerpani.png"
                                alt="Perpani"
                                className="h-10 w-10 sm:h-12 sm:w-12 object-contain animate-[bounceIn_0.6s_ease-out_0.1s_both]"
                            />
                            <img
                                src="/images/LogoBACS.png"
                                alt="BACS"
                                className="h-8 w-8 sm:h-10 sm:w-10 object-contain animate-[bounceIn_0.6s_ease-out_0.2s_both]"
                            />
                        </div>

                        {/* Header */}
                        <div className="mb-6 sm:mb-8 animate-[slideInLeft_0.6s_ease-out]">
                            <button
                                onClick={() => setShowRegistrationType(true)}
                                className="flex items-center gap-2 text-green-600 font-semibold mb-3 sm:mb-4 hover:text-green-700 transition-all hover:translate-x-[-4px]"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                                {data.registration_type === 'individual' ? 'Registrasi Perorangan' : 'Registrasi Grup'}
                            </h2>
                            <p className="text-sm sm:text-base text-gray-600">Lengkapi form di bawah ini untuk registrasi</p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {participants.map((participant, index) => (
                                <div key={index} className="space-y-4 animate-[fadeInUp_0.6s_ease-out]" style={{ animationDelay: `${index * 0.1}s` }}>
                                    {index > 0 && (
                                        <div className="flex items-center justify-between pt-6 border-t gap-2">
                                            <h3 className="text-base sm:text-lg font-bold text-gray-900">Peserta {index + 1}</h3>
                                            <button
                                                type="button"
                                                onClick={() => removeParticipant(index)}
                                                className="text-red-500 hover:text-red-700 transition-all hover:scale-110 hover:rotate-90 flex-shrink-0"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    )}

                                    {/* Name Input */}
                                    <div className="transform transition-all hover:translate-x-1">
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Nama Lengkap</label>
                                        <input
                                            type="text"
                                            name={`participants.${index}.name`}
                                            value={participant.name}
                                            onChange={handleChange}
                                            placeholder="Nama Lengkap"
                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all focus:scale-[1.01] text-sm"
                                        />
                                        {allErrors[`participants.${index}.name`] && (
                                            <p className="mt-1 text-xs text-red-600 animate-[shake_0.5s_ease-out]">{allErrors[`participants.${index}.name`]}</p>
                                        )}
                                    </div>

                                    {/* Phone Input */}
                                    <div className="transform transition-all hover:translate-x-1">
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Nomor HP</label>
                                        <input
                                            type="tel"
                                            name={`participants.${index}.phone`}
                                            value={participant.phone}
                                            onChange={handleChange}
                                            placeholder="Nomor HP"
                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all focus:scale-[1.01] text-sm"
                                        />
                                        <p className="mt-1 text-xs text-gray-500 italic">Pastikan nomor Anda terdaftar pada WhatsApp untuk menerima QR Code</p>
                                        {allErrors[`participants.${index}.phone`] && (
                                            <p className="mt-1 text-xs text-red-600 animate-[shake_0.5s_ease-out]">{allErrors[`participants.${index}.phone`]}</p>
                                        )}
                                    </div>

                                    {/* Gender Selection */}
                                    <div>
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Jenis Kelamin</label>
                                        <div className="flex gap-4 sm:gap-6">
                                            <label className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.gender`}
                                                    value="male"
                                                    checked={participant.gender === 'male'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors">Laki-laki</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.gender`}
                                                    value="female"
                                                    checked={participant.gender === 'female'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors">Perempuan</span>
                                            </label>
                                        </div>
                                        {allErrors[`participants.${index}.gender`] && (
                                            <p className="mt-1 text-xs text-red-600 animate-[shake_0.5s_ease-out]">{allErrors[`participants.${index}.gender`]}</p>
                                        )}
                                    </div>

                                    {/* Grid: Domicile & Birth Date */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div className="transform transition-all hover:translate-x-1">
                                            <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Domisili</label>
                                            <select
                                                name={`participants.${index}.domicile`}
                                                value={participant.domicile}
                                                onChange={handleChange}
                                                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-white focus:scale-[1.01] text-sm"
                                            >
                                                <option value="">Pilih Provinsi</option>
                                                {indonesiaProvinces.map((province) => (
                                                    <option key={province} value={province}>
                                                        {province}
                                                    </option>
                                                ))}
                                            </select>
                                            {allErrors[`participants.${index}.domicile`] && (
                                                <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out] flex items-center gap-1">
                                                    <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    {allErrors[`participants.${index}.domicile`]}
                                                </p>
                                            )}
                                        </div>

                                        <div className="transform transition-all hover:translate-x-1">
                                            <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Tanggal Lahir</label>
                                            <input
                                                type="date"
                                                name={`participants.${index}.birth_date`}
                                                value={participant.birth_date}
                                                onChange={handleChange}
                                                max="2012-12-31"
                                                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all focus:scale-[1.01] text-sm"
                                            />
                                            {allErrors[`participants.${index}.birth_date`] && (
                                                <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out] flex items-center gap-1">
                                                    <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    {allErrors[`participants.${index}.birth_date`]}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Club Selection */}
                                    {/* Club Selection */}
                                    <div className="transform transition-all hover:translate-x-1">
                                        <SearchableClubSelect
                                            label="Asal Club/Umum"
                                            name={`participants.${index}.club`}
                                            value={participant.club}
                                            onChange={handleChange}
                                            options={clubOptions}
                                            error={allErrors[`participants.${index}.club`]}
                                        />
                                        {/* Manual Club Input */}
                                        {participant.club === 'other' && (
                                            <div className="mt-3 animate-[slideDown_0.3s_ease-out]">
                                                <input
                                                    type="text"
                                                    name={`participants.${index}.club_manual`}
                                                    value={participant.club_manual || ''}
                                                    onChange={handleChange}
                                                    placeholder="Masukkan nama club Anda"
                                                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all bg-orange-50 focus:scale-[1.01] placeholder-orange-400 text-sm"
                                                    autoFocus
                                                />
                                                <p className="mt-1 text-xs text-orange-600 italic flex items-center gap-1">
                                                    <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                    </svg>
                                                    Tulis nama club Anda dengan lengkap
                                                </p>
                                            </div>
                                        )}

                                        {allErrors[`participants.${index}.club`] && (
                                            <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out] flex items-center gap-1">
                                                <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {allErrors[`participants.${index}.club`]}
                                            </p>
                                        )}
                                        {allErrors[`participants.${index}.club_manual`] && (
                                            <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out] flex items-center gap-1">
                                                <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {allErrors[`participants.${index}.club_manual`]}
                                            </p>
                                        )}
                                    </div>

                                    {/* Shirt Size */}
                                    <div className="transform transition-all hover:translate-x-1">
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Ukuran Baju</label>
                                        <select
                                            name={`participants.${index}.shirt_size`}
                                            value={participant.shirt_size}
                                            onChange={handleChange}
                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-white focus:scale-[1.01] text-sm"
                                        >
                                            <option value="">Pilih Ukuran</option>
                                            <option value="S">S</option>
                                            <option value="M">M</option>
                                            <option value="L">L</option>
                                            <option value="XL">XL</option>
                                            <option value="XXL">XXL</option>
                                            <option value="XXXL">XXXL</option>
                                        </select>
                                        {allErrors[`participants.${index}.shirt_size`] && (
                                            <p className="mt-1 text-xs text-red-600 animate-[shake_0.5s_ease-out]">{allErrors[`participants.${index}.shirt_size`]}</p>
                                        )}
                                    </div>

                                    {/* Has Bow */}
                                    <div>
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Membawa/Memiliki Busur</label>
                                        <div className="flex gap-4 sm:gap-6">
                                            <label className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.has_bow`}
                                                    value="yes"
                                                    checked={participant.has_bow === 'yes'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors">Ya</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.has_bow`}
                                                    value="no"
                                                    checked={participant.has_bow === 'no'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors">Tidak</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Bow Category */}
                                    <div>
                                        <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2">Kategori Busur</label>
                                        <div className="space-y-3">
                                            {/* Compound */}
                                            <label className="flex items-start gap-3 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.bow_main_category`}
                                                    value="compound"
                                                    checked={participant.bow_main_category === 'compound'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors font-semibold">
                                                    Compound
                                                </span>
                                            </label>

                                            {/* Compound Submenu */}
                                            {participant.bow_main_category === 'compound' && (
                                                <div className="ml-6 sm:ml-7 space-y-2 border-l-2 border-green-200 pl-3 sm:pl-4">
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="compound-target"
                                                            checked={participant.bow_category === 'compound-target'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Target
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="compound-hunting"
                                                            checked={participant.bow_category === 'compound-hunting'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Hunting
                                                        </span>
                                                    </label>
                                                </div>
                                            )}

                                            {/* Recurve */}
                                            <label className="flex items-start gap-3 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.bow_main_category`}
                                                    value="recurve"
                                                    checked={participant.bow_main_category === 'recurve'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors font-semibold">
                                                    Recurve
                                                </span>
                                            </label>

                                            {/* Recurve Submenu */}
                                            {participant.bow_main_category === 'recurve' && (
                                                <div className="ml-6 sm:ml-7 space-y-2 border-l-2 border-green-200 pl-3 sm:pl-4">
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="recurve-wooden"
                                                            checked={participant.bow_category === 'recurve-wooden'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Wooden
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="recurve-olympic"
                                                            checked={participant.bow_category === 'recurve-olympic'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Olympic
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="recurve-hunting"
                                                            checked={participant.bow_category === 'recurve-hunting'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Hunting
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="recurve-barebow"
                                                            checked={participant.bow_category === 'recurve-barebow'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Barebow
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="recurve-recreational"
                                                            checked={participant.bow_category === 'recurve-recreational'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Recreational
                                                        </span>
                                                    </label>
                                                </div>
                                            )}

                                            {/* Traditional */}
                                            <label className="flex items-start gap-3 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name={`participants.${index}.bow_main_category`}
                                                    value="traditional"
                                                    checked={participant.bow_main_category === 'traditional'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                />
                                                <span className="text-xs sm:text-base text-gray-700 group-hover:text-green-600 transition-colors font-semibold">
                                                    Traditional
                                                </span>
                                            </label>

                                            {/* Traditional Submenu */}
                                            {participant.bow_main_category === 'traditional' && (
                                                <div className="ml-6 sm:ml-7 space-y-2 border-l-2 border-green-200 pl-3 sm:pl-4">
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="traditional-horsebow"
                                                            checked={participant.bow_category === 'traditional-horsebow'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Horsebow
                                                        </span>
                                                    </label>
                                                    <label className="flex items-start gap-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={`participants.${index}.bow_category`}
                                                            value="traditional-jemparing"
                                                            checked={participant.bow_category === 'traditional-jemparing'}
                                                            onChange={handleChange}
                                                            className="w-4 h-4 text-green-600 focus:ring-green-500 mt-1 flex-shrink-0"
                                                        />
                                                        <span className="text-xs sm:text-sm text-gray-600 group-hover:text-green-600 transition-colors">
                                                            Jemparing
                                                        </span>
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                        {allErrors[`participants.${index}.bow_category`] && (
                                            <p className="mt-2 text-xs text-red-600 animate-[shake_0.5s_ease-out]">
                                                {allErrors[`participants.${index}.bow_category`]}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* Add Participant Button */}
                            {data.registration_type === 'group' && participants.length < 5 && (
                                <button
                                    type="button"
                                    onClick={addParticipant}
                                    className="w-full py-2 sm:py-3 px-4 border-2 border-dashed border-green-500 rounded-lg text-green-600 hover:bg-green-50 transition-all flex items-center justify-center gap-2 font-semibold hover:scale-[1.02] hover:shadow-md text-sm"
                                >
                                    <svg className="w-5 h-5 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                    </svg>
                                    Tambah Peserta ({participants.length}/5)
                                </button>
                            )}

                            {/* Submit Button */}
<button
  type="submit"
  disabled={processing || isRedirecting} // ✅ gabungkan dua kondisi
  className="w-full py-3 sm:py-4 px-4 sm:px-6 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base"
>
  {processing || isRedirecting ? (
    <span className="flex items-center justify-center gap-2">
      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      Mengalihkan ke pembayaran...
    </span>
  ) : (
    "LANJUT KE PEMBAYARAN"
  )}
</button>

                        </form>
                    </div>

                    {/* Footer */}
                    <footer className="py-6 sm:py-8 px-4 text-center bg-white animate-[fadeIn_1s_ease-out_0.8s_both]">
                        <div className="max-w-2xl mx-auto">
                            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent mb-4 sm:mb-6"></div>
                            <p className="text-sm sm:text-base text-gray-600 font-medium">
                                © 2025 Tahura Archery Huntventure. All rights reserved.
                            </p>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
                                Powered by PERPANI Indonesia
                            </p>
                        </div>
                    </footer>
                </div>
            </div>

      

            <style>{`
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideInLeft {
                    from {
                        opacity: 0;
                        transform: translateX(-30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        max-height: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        max-height: 500px;
                        transform: translateY(0);
                    }
                }
                @keyframes bounceIn {
                    0% {
                        opacity: 0;
                        transform: scale(0.3);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.05);
                    }
                    70% {
                        transform: scale(0.9);
                    }
                    100% {
                        transform: scale(1);
                    }
                }
                @keyframes scaleIn {
                    from {
                        transform: scale(0);
                    }
                    to {
                        transform: scale(1);
                    }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                    20%, 40%, 60%, 80% { transform: translateX(5px); }
                }
            `}</style>
        </div>
    );
};
// Main Export
export default function ArcheryRegistration({ images, flash }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        registration_type: 'individual',
        participants: [{
            name: '',
            phone: '',
            club: '',
            club_manual: '',
            gender: '',
            domicile: '',
            birth_date: '',
            shirt_size: '',
            bow_category: ''
        }]
    });

    const [showIntro, setShowIntro] = useState(true);
    const [showRegistrationSplash, setShowRegistrationSplash] = useState(false);
    const [showMainContent, setShowMainContent] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [registrationData, setRegistrationData] = useState(null);

    const handleIntroComplete = () => {
        setShowIntro(false);
        setTimeout(() => {
            setShowRegistrationSplash(true);
        }, 100);
    };

    const handleRegisterClick = () => {
        setShowRegistrationSplash(false);
        setTimeout(() => {
            setShowMainContent(true);
        }, 100);
    };

    const handleSuccess = (submittedData) => {
        setRegistrationData(submittedData);
        setShowSuccessModal(true);
    };

    const handleCloseModal = () => {
        setShowSuccessModal(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <Head title="Registration" />

            {showIntro && <IntroSplash onComplete={handleIntroComplete} />}

            {!showIntro && showRegistrationSplash && <RegistrationSplash onRegister={handleRegisterClick} />}

            {!showIntro && !showRegistrationSplash && showMainContent && (
                <MainContent
                    isVisible={showMainContent}
                    data={data}
                    setData={setData}
                    post={post}
                    processing={processing}
                    errors={errors}
                    reset={reset}
                    clearErrors={clearErrors}
                    onSuccess={handleSuccess}
                />
            )}

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={handleCloseModal}
                registrationData={registrationData}
            />
        </>
    );
}