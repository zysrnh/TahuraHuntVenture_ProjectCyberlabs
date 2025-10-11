    import { Head, useForm } from "@inertiajs/react";
    import z from "zod";
    import React, { useState, useEffect } from 'react';

    // --- Info Card Component for Modal ---
    const InfoCardModal = ({ icon, title, description }) => (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex flex-col items-center text-center">
                <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                    style={{ backgroundColor: '#C8102E' }}
                >
                    {icon}
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-xs text-gray-600">{description}</p>
            </div>
        </div>
    );

    // --- Success Modal Component ---
    const SuccessModal = ({ isOpen, onClose, registrationData }) => {
        const [isAnimating, setIsAnimating] = useState(false);

        useEffect(() => {
            if (isOpen) {
                setTimeout(() => setIsAnimating(true), 10);
            } else {
                setIsAnimating(false);
            }
        }, [isOpen]);

        if (!isOpen) return null;

        return (
            <div className="fixed inset-0 z-50 overflow-y-auto">
                {/* Backdrop with softer color */}
                <div 
                    className={`fixed inset-0 bg-gray-900 transition-opacity duration-500 ${isAnimating ? 'bg-opacity-40' : 'bg-opacity-0'}`}
                    onClick={onClose}
                ></div>

                {/* Modal */}
                <div className="flex items-center justify-center min-h-screen p-4">
                    <div className={`relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-500 ${isAnimating ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors bg-white rounded-full p-1 shadow-md"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div className="p-8 md:p-12">
                            {/* Success Icon with animation */}
                            <div className="flex justify-center mb-6">
                                <div className={`w-24 h-24 bg-green-100 rounded-full flex items-center justify-center transition-all duration-700 delay-200 ${isAnimating ? 'scale-100 rotate-0' : 'scale-0 rotate-180'}`}>
                                    <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Title & Message */}
                            <div className={`text-center mb-8 transition-all duration-700 delay-300 ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                    REGISTRASI BERHASIL!
                                </h2>
                                <p className="text-lg text-gray-700 mb-2">
                                    Terima kasih, <strong>{registrationData?.name}</strong>!
                                </p>
                                <p className="text-base text-gray-600">
                                    Data Anda telah berhasil tersimpan dalam sistem kami.
                                </p>
                            </div>

                            {/* Status Badge */}
                            <div className={`bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 mb-8 transition-all duration-700 delay-400 ${isAnimating ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>
                                <div className="flex items-start">
                                    <div className="flex-shrink-0">
                                        <svg className="w-6 h-6 text-yellow-600 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div className="ml-4 flex-1">
                                        <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                                            Menunggu Persetujuan Admin
                                        </h3>
                                        <p className="text-sm text-yellow-700 leading-relaxed">
                                            Registrasi Anda sedang dalam proses verifikasi. Setelah disetujui oleh admin, QR Code untuk check-in event akan dikirimkan ke nomor WhatsApp yang telah Anda daftarkan.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Info Cards Grid */}
                            <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 transition-all duration-700 delay-500 ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                                <InfoCardModal
                                    icon={
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    }
                                    title="Verifikasi Data"
                                    description="Admin akan memverifikasi data registrasi Anda"
                                />
                                <InfoCardModal
                                    icon={
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                        </svg>
                                    }
                                    title="QR Code Dikirim"
                                    description="QR Code akan dikirim melalui WhatsApp Anda"
                                />
                                <InfoCardModal
                                    icon={
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    }
                                    title="Hadiri Event"
                                    description="Gunakan QR Code untuk check-in di lokasi event"
                                />
                            </div>

                            {/* Contact Information */}
                            <div className={`border-t border-gray-200 pt-8 transition-all duration-700 delay-600 ${isAnimating ? 'opacity-100' : 'opacity-0'}`}>
                                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
                                    Butuh Bantuan?
                                </h3>
                                <p className="text-sm text-gray-600 text-center mb-6">
                                    Hubungi tim kami jika Anda memiliki pertanyaan atau memerlukan bantuan
                                </p>
                                <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-6">
                                    <a
                                        href="https://wa.me/6281234567890"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-6 py-3 rounded text-white font-medium transition-all hover:opacity-90 w-full sm:w-auto justify-center"
                                        style={{ backgroundColor: '#C8102E' }}
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                        Hubungi via WhatsApp
                                    </a>
                                    <a
                                        href="mailto:info@bni.com"
                                        className="inline-flex items-center px-6 py-3 rounded bg-gray-800 text-white font-medium transition-all hover:bg-gray-900 w-full sm:w-auto justify-center"
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        Kirim Email
                                    </a>
                                </div>
                            </div>

                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="w-full py-3 px-6 rounded-xl text-white font-semibold transition-all shadow-lg hover:shadow-xl mt-6"
                                style={{ backgroundColor: '#C8102E' }}
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // --- Input Components ---
    const InputField = ({ label, name, value, onChange, error, type = 'text', required = false, ...props }) => {
        const isTextarea = type === 'textarea';
        const commonClasses = `mt-2 block w-full px-4 py-3 bg-white border ${error ? 'border-red-500' : 'border-gray-300'} rounded text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-all`;
        
        return (
            <div>
                <label htmlFor={name} className="block text-sm font-normal text-gray-800 mb-1">
                    {label}
                </label>
                {isTextarea ? (
                    <textarea 
                        id={name} 
                        name={name} 
                        value={value || ''} 
                        onChange={onChange} 
                        rows="4" 
                        className={commonClasses + ' resize-none'} 
                        {...props}
                    />
                ) : (
                    <input 
                        id={name} 
                        type={type} 
                        name={name} 
                        value={value || ''} 
                        onChange={onChange} 
                        className={commonClasses} 
                        {...props} 
                    />
                )}
                {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
            </div>
        );
    };

    const SelectField = ({ label, name, value, onChange, error, options, required = false, ...props }) => {
        const commonClasses = `mt-2 block w-full px-4 py-3 bg-white border ${error ? 'border-red-500' : 'border-gray-300'} rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-all`;
        
        return (
            <div>
                <label htmlFor={name} className="block text-sm font-normal text-gray-800 mb-1">
                    {label}
                </label>
                <select
                    id={name}
                    name={name}
                    value={value || ''}
                    onChange={onChange}
                    className={commonClasses}
                    {...props}
                >
                    <option value="">Pilih {label}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
            </div>
        );
    };

    const FileUploadField = ({ label, name, onChange, error, required = false, accept = "image/*" }) => {
        const [fileName, setFileName] = useState("");

        const handleFileChange = (e) => {
            const file = e.target.files[0];
            if (file) {
                setFileName(file.name);
                onChange(e);
            }
        };

        return (
            <div>
                <label htmlFor={name} className="block text-sm font-normal text-gray-800 mb-1">
                    {label}
                </label>
                <div className="mt-2">
                    <label htmlFor={name} className="cursor-pointer">
                        <div className={`flex items-center justify-center px-4 py-3 border ${error ? 'border-red-500' : 'border-gray-300'} rounded bg-gray-100 hover:bg-gray-200 transition-all`}>
                            <span className="text-sm text-gray-600">
                                {fileName ? fileName : "Choose File"}
                            </span>
                        </div>
                    </label>
                    <input 
                        id={name} 
                        name={name} 
                        type="file" 
                        onChange={handleFileChange} 
                        accept={accept}
                        className="hidden"
                    />
                </div>
                {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
            </div>
        );
    };

    const Button = ({ children, processing, type = "submit", className = "" }) => (
        <button
            type={type}
            disabled={processing}
            className={`w-full flex justify-center items-center py-3 px-6 border border-transparent rounded text-base font-medium text-white transition-all ${processing ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-700 hover:bg-red-800'} ${className}`}
            style={{ backgroundColor: processing ? '#9CA3AF' : '#C8102E' }}
        >
            {processing ? (
                <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Memproses...
                </>
            ) : children}
        </button>
    );

    const BNILogo = ({ isVisible }) => (
        <div className={`flex justify-center mb-8 transition-all duration-1000 ${isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-8'}`}>
            <div className="flex items-center justify-center">
                <img 
                    src="/images/Group7.png" 
                    alt="BNI Logo" 
                    className="h-16 md:h-20 object-contain"
                />
            </div>
        </div>
    );

    const IntroSplash = ({ onComplete }) => {
        const [fadeOut, setFadeOut] = useState(false);

        useEffect(() => {
            const timer = setTimeout(() => {
                setFadeOut(true);
                setTimeout(onComplete, 800);
            }, 2000);
            return () => clearTimeout(timer);
        }, [onComplete]);

        return (
            <div className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-800 ${fadeOut ? 'opacity-0' : 'opacity-100'}`} 
                style={{ background: '#FFFFFF' }}>
                <div className="text-center">
                    <div className="animate-pulse">
                        <img 
                            src="/images/bni_unity.png" 
                            alt="BNI Logo" 
                            className="h-48 md:h-64 object-contain"
                        />
                    </div>
                </div>
            </div>
        );
    };

    const MainContent = ({ isVisible, images, flash, data, setData, post, processing, errors, reset, clearErrors, onSuccess }) => {
        const [localErrors, setLocalErrors] = useState({});

        const businessClassificationOptions = [
            { value: 'umkm', label: 'UMKM' },
            { value: 'menengah', label: 'Menengah' },
            { value: 'besar', label: 'Besar' }
        ];

        const businessTypeOptions = [
            { value: 'barang', label: 'Barang' },
            { value: 'jasa', label: 'Jasa' }
        ];

        const schema = z.object({
            name: z.string().min(3, { message: "Nama lengkap minimal 3 karakter." }),
            company_name: z.string().min(1, { message: "Nama perusahaan wajib diisi." }),
            phone: z.string().regex(/^(\+?62|0)\d{8,}$/, { message: "Format nomor telepon tidak valid. Gunakan format: 0812... atau +6281..." }),
            business_classification: z.string().min(1, { message: "Klasifikasi usaha wajib diisi." }),
            business_type: z.string().min(1, { message: "Barang/Jasa wajib diisi." }),
            sponsor_name: z.string().min(1, { message: "Nama sponsor yang mengundang wajib diisi." }),
            payment_proof: z.any().refine((file) => file !== null && file !== undefined, {
                message: "Bukti bayar wajib diupload."
            })
        });

        const handleChange = (e) => {
            const { name, value } = e.target;
            setData(name, value);
            
            if (localErrors[name]) {
                setLocalErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[name];
                    return newErrors;
                });
            }
            
            if (errors[name]) {
                clearErrors(name);
            }
        };

        const handleFileChange = (e) => {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    setLocalErrors(prev => ({
                        ...prev,
                        payment_proof: "Ukuran file maksimal 5MB"
                    }));
                    return;
                }
                
                setData('payment_proof', file);
                
                if (localErrors.payment_proof) {
                    setLocalErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.payment_proof;
                        return newErrors;
                    });
                }
            }
        };

        const handleSubmit = (e) => {
            e.preventDefault();

            const result = schema.safeParse(data);
            if (!result.success) {
                const newErrors = {};
                result.error.issues.forEach((issue) => {
                    newErrors[issue.path[0]] = issue.message;
                });
                setLocalErrors(newErrors);
                return;
            }

            setLocalErrors({});
            clearErrors();

            post(route("form.submit_form"), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: (response) => {
                    onSuccess(data);
                    reset();
                    setLocalErrors({});
                },
                onError: (errors) => {
                    setLocalErrors(errors);
                },
            });
        };

        const allErrors = { ...errors, ...localErrors };

        return (
            <div className={`min-h-screen transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`} 
                style={{ background: '#E8E8E8' }}>
                
                <main className="flex flex-col items-center px-4 py-12 relative z-10">
                    {flash?.error && (
                        <div className={`w-full max-w-2xl mb-6 p-4 bg-red-100 border border-red-400 rounded transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'}`}>
                            <p className="text-red-800">{flash.error}</p>
                        </div>
                    )}

                    <BNILogo isVisible={isVisible} />

                    <div className={`w-full max-w-2xl transition-all duration-1000 delay-400 ${isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-8'}`}>
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="text-center mb-6">
                                    <h1 className="text-2xl font-bold text-gray-900">
                                        ISI FORM REGISTRASI BERIKUT
                                    </h1>
                                </div>
                                
                                <InputField 
                                    label="Nama" 
                                    name="name" 
                                    value={data.name} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.name}
                                    placeholder=""
                                />
                                
                                <InputField 
                                    label="Nama Perusahaan" 
                                    name="company_name" 
                                    value={data.company_name} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.company_name}
                                    placeholder=""
                                />
                                
                                <InputField 
                                    label="No Handphone (yang terhubung dengan WhatsApp)" 
                                    name="phone" 
                                    value={data.phone} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.phone} 
                                    type="tel"
                                    placeholder=""
                                />
                                
                                <SelectField 
                                    label="Klasifikasi Usaha" 
                                    name="business_classification" 
                                    value={data.business_classification} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.business_classification}
                                    options={businessClassificationOptions}
                                />
                                
                                <SelectField 
                                    label="Barang / Jasa" 
                                    name="business_type" 
                                    value={data.business_type} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.business_type}
                                    options={businessTypeOptions}
                                />
                                
                                <InputField 
                                    label="Sponsor Yang Mengundang" 
                                    name="sponsor_name" 
                                    value={data.sponsor_name} 
                                    onChange={handleChange} 
                                    required 
                                    error={allErrors.sponsor_name}
                                    placeholder=""
                                />
                                
                                <FileUploadField 
                                    label="Bukti Pembayaran" 
                                    name="payment_proof" 
                                    onChange={handleFileChange} 
                                    required 
                                    error={allErrors.payment_proof}
                                    accept="image/png,image/jpeg,image/jpg"
                                />

                                <div className="pt-4">
                                    <Button type="submit" processing={processing}>
                                        Registrasi
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </main>

                <footer className={`py-6 px-4 text-center relative z-10 transition-all duration-1000 delay-600 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="max-w-2xl mx-auto">
                        <p className="text-gray-600 text-sm">
                            Copyright 2025 © Business Network International
                        </p>
                    </div>
                </footer>
            </div>
        );
    };

    // --- Main Export Component ---
    export default function Seminar({ images, flash }) {
        const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
            name: "",
            company_name: "",
            phone: "",
            business_classification: "",
            business_type: "",
            sponsor_name: "",
            payment_proof: null,
        });

        const [showIntro, setShowIntro] = useState(true);
        const [showMainContent, setShowMainContent] = useState(false);
        const [showSuccessModal, setShowSuccessModal] = useState(false);
        const [registrationData, setRegistrationData] = useState(null);

        const handleIntroComplete = () => {
            setShowIntro(false);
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
                <Head title="Registrasi BNI" />
                
                {showIntro && <IntroSplash onComplete={handleIntroComplete} />}
                
                {!showIntro && (
                    <MainContent 
                        isVisible={showMainContent}
                        images={images}
                        flash={flash}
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