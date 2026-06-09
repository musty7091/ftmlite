"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function SifreYenile() {
  const [hazir, setHazir] = useState(false);
  const [gecerliLink, setGecerliLink] = useState(false);

  const [sifre, setSifre] = useState("");
  const [sifreTekrar, setSifreTekrar] = useState("");
  const [hata, setHata] = useState("");
  const [basarili, setBasarili] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  useEffect(() => {
    let cozuldu = false;

    // 1) Supabase, sıfırlama linkinden gelindiğinde "PASSWORD_RECOVERY"
    //    olayını tetikler. Bu olayı dinleyerek geçerli oturumu yakalıyoruz.
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
        cozuldu = true;
        setGecerliLink(true);
        setHazir(true);
      }
    });

    // 2) Bazı durumlarda olay sayfa açılmadan önce geçmiş olabilir;
    //    o yüzden mevcut oturuma da bakıyoruz (yedek kontrol).
    (async () => {
      const { data } = await supabase.auth.getSession();
      // Olay yakalanana kadar kısa bir süre tanı
      setTimeout(() => {
        if (!cozuldu) {
          setGecerliLink(!!data.session);
          setHazir(true);
        }
      }, 1200);
    })();

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  async function sifreyiKaydet() {
    setHata("");

    if (sifre.length < 6) {
      setHata("Şifre en az 6 karakter olmalı.");
      return;
    }
    if (sifre !== sifreTekrar) {
      setHata("Şifreler eşleşmiyor.");
      return;
    }

    setKaydediliyor(true);
    const { error } = await supabase.auth.updateUser({ password: sifre });

    if (error) {
      setHata("Şifre güncellenemedi. Bağlantı süresi dolmuş olabilir.");
      setKaydediliyor(false);
      return;
    }

    setBasarili(true);
    setKaydediliyor(false);
  }

  if (!hazir) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Bağlantı kontrol ediliyor...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Yeni Şifre Belirle</h1>
        </div>

        {basarili ? (
          <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-4 text-center">
            <p className="text-sm font-bold text-teal-800">Şifren güncellendi</p>
            <p className="mt-2 text-sm text-teal-900">
              Artık yeni şifrenle giriş yapabilirsin.
            </p>
            <a
              href="/"
              className="mt-4 inline-block text-sm font-bold text-teal-700 underline"
            >
              Giriş ekranına git
            </a>
          </div>
        ) : !gecerliLink ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
            <p className="text-sm font-bold text-amber-800">Geçersiz bağlantı</p>
            <p className="mt-2 text-sm text-amber-900">
              Bu sayfaya yalnızca e-postana gelen sıfırlama bağlantısı ile
              ulaşabilirsin. Bağlantının süresi dolmuş olabilir.
            </p>
            <a
              href="/sifremi-unuttum"
              className="mt-4 inline-block text-sm font-bold text-amber-700 underline"
            >
              Yeni bağlantı iste
            </a>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Yeni Şifre
              </label>
              <input
                type="password"
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Yeni Şifre (Tekrar)
              </label>
              <input
                type="password"
                value={sifreTekrar}
                onChange={(e) => setSifreTekrar(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sifreyiKaydet();
                }}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>

            {hata && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {hata}
              </p>
            )}

            <button
              onClick={sifreyiKaydet}
              disabled={kaydediliyor}
              className="mt-2 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
            >
              {kaydediliyor ? "Kaydediliyor..." : "Şifreyi Güncelle"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}