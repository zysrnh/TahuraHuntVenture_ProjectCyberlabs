import React, { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';

// Logo Component - BNI Style
const BNILogo = ({ isVisible }) => (
  <div
    className={`flex justify-center mb-8 transition-all duration-1000 ${
      isVisible
        ? 'opacity-100 transform translate-y-0'
        : 'opacity-0 transform translate-y-8'
    }`}
  >
    <div className="flex items-center justify-center">
      <img
        src="/images/Group7.png"
        alt="BNI Logo"
        className="h-16 md:h-20 object-contain"
      />
    </div>
  </div>
);

// Success Icon Component
const SuccessIcon = ({ isVisible }) => (
  <div
    className={`flex justify-center mb-8 transition-all duration-1000 delay-200 ${
      isVisible
        ? 'opacity-100 transform translate-y-0 scale-100'
        : 'opacity-0 transform translate-y-8 scale-50'
    }`}
  >
    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
      <svg
        className="w-12 h-12 text-green-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
          d="M5 13l4 4L19 7"
        />
      </svg>
    </div>
  </div>
);

// Info Card Component
const InfoCard = ({ icon, title, description, delay }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`bg-white rounded-lg p-6 shadow-md border border-gray-200 transition-all duration-700 ${
        isVisible
          ? 'opacity-100 transform translate-y-0'
          : 'opacity-0 transform translate-y-8'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: '#C8102E' }}
        >
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default function RegistrationSuccess({ registration, message }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <>
      <Head title="Registrasi Berhasil - BNI" />
      <div className="min-h-screen" style={{ background: '#E8E8E8' }}>
        <main className="flex flex-col items-center px-4 py-12">
          {/* Flash Message */}
          {message && (
            <div
              className={`w-full max-w-2xl mb-6 p-4 bg-green-100 border border-green-400 rounded transition-all duration-700 delay-300 ${
                isVisible
                  ? 'opacity-100 transform translate-y-0'
                  : 'opacity-0 transform translate-y-4'
              }`}
            >
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-800 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-green-800 font-medium">{message}</p>
              </div>
            </div>
          )}

          <BNILogo isVisible={isVisible} />

          <div
            className={`w-full max-w-3xl transition-all duration-1000 delay-400 ${
              isVisible
                ? 'opacity-100 transform translate-y-0'
                : 'opacity-0 transform translate-y-8'
            }`}
          >
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-8 md:p-12">
                <SuccessIcon isVisible={isVisible} />

                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                    REGISTRASI BERHASIL!
                  </h1>
                  <p className="text-lg text-gray-700 mb-2">
                    Terima kasih, <strong>{registration.name}</strong>!
                  </p>
                  <p className="text-base text-gray-600">
                    Kode Unik Anda:{' '}
                    <span className="font-mono text-gray-800 bg-gray-100 px-2 py-1 rounded">
                      {registration.unique_code}
                    </span>
                  </p>
                </div>

                {/* Status Badge */}
                <div
                  className={`bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 mb-8 transition-all duration-700 delay-600 ${
                    isVisible
                      ? 'opacity-100 transform translate-y-0'
                      : 'opacity-0 transform translate-y-8'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="w-6 h-6 text-yellow-600 mt-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                        Menunggu Persetujuan Admin
                      </h3>
                      <p className="text-sm text-yellow-700 leading-relaxed">
                        Registrasi Anda sedang dalam proses verifikasi. Setelah
                        disetujui oleh admin, QR Code untuk check-in event akan
                        dikirimkan ke nomor WhatsApp yang telah Anda daftarkan.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Info Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <InfoCard
                    icon={
                      <svg
                        className="w-8 h-8 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    }
                    title="Verifikasi Data"
                    description="Admin akan memverifikasi data registrasi Anda"
                    delay={800}
                  />
                  <InfoCard
                    icon={
                      <svg
                        className="w-8 h-8 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                    }
                    title="QR Code Dikirim"
                    description="QR Code akan dikirim melalui WhatsApp Anda"
                    delay={1000}
                  />
                  <InfoCard
                    icon={
                      <svg
                        className="w-8 h-8 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    }
                    title="Hadiri Event"
                    description="Gunakan QR Code untuk check-in di lokasi event"
                    delay={1200}
                  />
                </div>

                {/* Contact Information */}
                <div
                  className={`border-t border-gray-200 pt-8 transition-all duration-700 delay-1400 ${
                    isVisible
                      ? 'opacity-100 transform translate-y-0'
                      : 'opacity-0 transform translate-y-8'
                  }`}
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
                    Butuh Bantuan?
                  </h3>
                  <p className="text-sm text-gray-600 text-center mb-6">
                    Hubungi tim kami jika Anda memiliki pertanyaan atau memerlukan
                    bantuan
                  </p>
                  <div className="flex flex-col md:flex-row justify-center items-center gap-4">
                    <a
                      href="https://wa.me/6281234567890"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-6 py-3 rounded text-white font-medium transition-all hover:opacity-90"
                      style={{ backgroundColor: '#C8102E' }}
                    >
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      Hubungi via WhatsApp
                    </a>
                    <a
                      href="mailto:info@bni.com"
                      className="inline-flex items-center px-6 py-3 rounded bg-gray-800 text-white font-medium transition-all hover:bg-gray-900"
                    >
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                      Kirim Email
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer
          className={`py-6 px-4 text-center transition-all duration-1000 delay-1600 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="max-w-2xl mx-auto">
            <p className="text-gray-600 text-sm">
              Copyright 2025 © Business Network International
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}