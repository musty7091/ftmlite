"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function SifremiUnuttum() {
  const [email, setEmail] = useState("");
  const [gonderildi, setGonderildi] = useState(false);
  const [hata, setHata] = useState("");
  const [gonderiliyor, setGonderiliyor] = useState(false);

  async function sifirlamaMailiGonder() {
    setHata("");
    setGonderiliyor(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/sifre-yenile`,
    });

    if (error) {
      setHata("Bir sorun oluştu. E-postanı kontrol edip tekrar dene.");
      setGonderiliyor(false);
      return;
    }

    setGonderildi(true);
    setGonderiliyor(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Şifremi Unuttum</h1>
          <p className="mt-1 text-sm text-gray-500">
            E-posta adresine sıfırlama bağlantısı gönderelim
          </p>
        </div>

        {gonderildi ? (
          <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-4 text-center">
            <p className="text-sm font-bold text-teal-800">Bağlantı gönderildi</p>
            <p className="mt-2 text-sm text-teal-900">
              {email} adresine bir sıfırlama bağlantısı gönderdik. Gelen kutunu
              (ve spam klasörünü) kontrol et.
            </p>
            <a
              href="/"
              className="mt-4 inline-block text-sm font-bold text-teal-700 underline"
            >
              Giriş ekranına dön
            </a>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                E-posta
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sifirlamaMailiGonder();
                }}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                placeholder="ornek@mail.com"
                autoComplete="email"
              />
            </div>

            {hata && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {hata}
              </p>
            )}

            <button
              onClick={sifirlamaMailiGonder}
              disabled={gonderiliyor}
              className="mt-2 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
            >
              {gonderiliyor ? "Gönderiliyor..." : "Sıfırlama Bağlantısı Gönder"}
            </button>

            <a
              href="/"
              className="text-center text-sm font-medium text-gray-500 underline"
            >
              Giriş ekranına dön
            </a>
          </div>
        )}
      </div>
    </main>
  );
}