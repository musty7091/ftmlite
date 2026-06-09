"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type AppUser = {
  id: string;
  email: string;
  ad_soyad: string;
  rol: string;
  tenant_id: string | null;
};

export default function Home() {
  const [yukleniyor, setYukleniyor] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);

  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [hata, setHata] = useState("");
  const [girisYapiliyor, setGirisYapiliyor] = useState(false);

  useEffect(() => {
    kullaniciKontrolEt();
  }, []);

  async function kullaniciKontrolEt() {
    setYukleniyor(true);
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session) {
      await appUserGetir(sessionData.session.user.id);
    }
    setYukleniyor(false);
  }

  async function appUserGetir(authId: string) {
    const { data, error } = await supabase
      .from("users")
      .select("id, email, ad_soyad, rol, tenant_id")
      .eq("auth_id", authId)
      .single();

    if (!error && data) {
      setUser(data as AppUser);
    } else {
      setUser(null);
    }
  }

  async function girisYap() {
    setHata("");
    setGirisYapiliyor(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: sifre,
    });

    if (error) {
      setHata("Giriş başarısız: e-posta veya şifre hatalı.");
      setGirisYapiliyor(false);
      return;
    }

    if (data.user) {
      await appUserGetir(data.user.id);
    }
    setGirisYapiliyor(false);
  }

  async function cikisYap() {
    await supabase.auth.signOut();
    setUser(null);
    setEmail("");
    setSifre("");
  }

  // --- Yükleniyor ekranı ---
  if (yukleniyor) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Yükleniyor...</p>
      </main>
    );
  }

  // --- Giriş yapılmışsa: basit panel ---
  if (user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">FTM</h1>
            <p className="text-sm text-gray-500">Finansal Takip Merkezi</p>
          </div>

          <div className="mt-6 rounded-xl bg-gray-900 p-5 text-white">
            <p className="text-sm text-teal-300">Hoş geldin</p>
            <p className="mt-1 text-xl font-bold">{user.ad_soyad}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/10 px-3 py-1">{user.email}</span>
              <span className="rounded-full bg-teal-400 px-3 py-1 font-bold text-gray-900">
                {user.rol}
              </span>
            </div>
          </div>

          {user.rol === "super_admin" && (
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4">
              <p className="text-sm font-bold text-teal-800">Süper Admin paneli</p>
              <p className="mt-1 text-sm text-teal-900">
                Tüm sistemin yöneticisisin. İşletme ve lisans yönetimi buraya gelecek.
              </p>
            </div>
          )}

          <button
            onClick={cikisYap}
            className="mt-6 w-full rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-200"
          >
            Çıkış Yap
          </button>
        </div>
      </main>
    );
  }

  // --- Giriş ekranı ---
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">FTM</h1>
          <p className="mt-1 text-sm text-gray-500">Finansal Takip Merkezi</p>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              E-posta
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="ornek@mail.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Şifre
            </label>
            <input
              type="password"
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") girisYap();
              }}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {hata && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {hata}
            </p>
          )}

          <button
            onClick={girisYap}
            disabled={girisYapiliyor}
            className="mt-2 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {girisYapiliyor ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>

          <a
            href="/sifremi-unuttum"
            className="text-center text-sm font-medium text-gray-500 underline"
          >
            Şifremi unuttum
          </a>
        </div>
      </div>
    </main>
  );
}