"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Home() {
  const [durum, setDurum] = useState("Bağlantı test ediliyor...");

  useEffect(() => {
    async function testBaglanti() {
      const { error } = await supabase.from("_test_").select("*").limit(1);

      if (!error) {
        setDurum("✅ Bağlantı başarılı! (test tablosu bulundu)");
      } else if (
        error.message.includes("does not exist") ||
        error.code === "PGRST205" ||
        error.code === "42P01"
      ) {
        setDurum("✅ Supabase bağlantısı çalışıyor! (veritabanı henüz boş)");
      } else {
        setDurum("❌ Bağlantı hatası: " + error.message);
      }
    }

    testBaglanti();
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-bold">FTM Lite</h1>
      <p className="text-sm text-gray-500">Finansal Takip Merkezi</p>
      <div className="mt-6 rounded-lg border border-gray-300 bg-gray-50 px-6 py-4 text-center">
        <p className="text-base font-medium">{durum}</p>
      </div>
    </main>
  );
}