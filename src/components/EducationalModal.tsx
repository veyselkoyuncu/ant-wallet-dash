"use client";

import React from "react";

interface EducationalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EducationalModal({ isOpen, onClose }: EducationalModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 animate-scale-in text-left max-h-[85vh] flex flex-col justify-between">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4 shrink-0">
          <div>
            <span className="text-[10px] font-semibold text-violet-500 dark:text-violet-400 uppercase tracking-widest font-mono">
              Web3 & Blockchain Academy
            </span>
            <h4 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
              Blockchain Mantığı Nasıl Çalışır?
            </h4>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed py-2">
          
          {/* Section 1: Keys */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-900">
            <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <span className="text-violet-500">🔑</span> Özel ve Genel Anahtarlar (Public/Private Keys)
            </h5>
            <p className="text-xs">
              Blockchain cüzdanınız aslında fonlarınızı "içinde" tutmaz. Varlıklarınız, blok zinciri üzerindeki dağıtık defterde (ledger) kayıtlıdır. Cüzdanınız ise iki anahtardan oluşur:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
              <li><strong>Genel Anahtar (Public Key / Address):</strong> IBAN numaranız gibidir. Herkesle paylaşabilirsiniz, dışarıdan fon almak için bu adresi kullanırsınız.</li>
              <li><strong>Özel Anahtar (Private Key):</strong> Kasanızın şifresi veya imza yetkiniz gibidir. Asla kimseyle paylaşılmamalıdır! Bir işlem gönderdiğinizde, cüzdanınız bu anahtar ile işlemi şifreleyerek imzalar.</li>
            </ul>
          </div>

          {/* Section 2: Mempool */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-900">
            <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <span className="text-cyan-500">⏳</span> Bellek Havuzu (Mempool) Nedir?
            </h5>
            <p className="text-xs">
              Mempool, ağdaki tüm madencilerin/doğrulayıcıların bekleyen işlemleri (pending tx) izlediği geçici bir bellek alanıdır. Bir işlem cüzdanınızdan çıkıp imzalandığında, doğrudan bloğa yazılmaz. Önce Mempool'a düşer ve sırasını bekler.
            </p>
          </div>

          {/* Section 3: Gas Fee */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-900">
            <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <span className="text-amber-500">🔥</span> Gas Ücreti (Gas Fee) Mantığı
            </h5>
            <p className="text-xs">
              Blockchain'de işlem yapmak, ağdaki bilgisayarların CPU/hesaplama gücünü kullanır. Bunun karşılığı olarak madencilere "Gas Ücreti" ödenir. 
              Blokların boyutları sınırlı olduğu için madenciler, mempool'daki bekleyen işlemler arasından <strong>en yüksek gas ücreti sunanları</strong> öncelikli olarak seçip bloğa eklerler. Ağ yoğunlaştıkça (congestion) gas ücretleri de artar.
            </p>
          </div>

          {/* Section 4: Mining & Consensus */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-900">
            <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <span className="text-emerald-500">🏗️</span> Blok Madenciliği ve Konsensüs
            </h5>
            <p className="text-xs">
              Madenciler, seçtikleri işlemleri bir bloğa paketler. Sonrasında, Proof of Work (İş Kanıtı - örn. Bitcoin) veya Proof of Stake (Hisse Kanıtı - örn. Ethereum, Solana) konsensüs protokollerine göre matematiksel bir bulmacayı çözmeye veya ağı koordine etmeye çalışırlar. 
              Bulmaca çözüldüğünde yeni blok oluşturulur ve zincirin son halkasına eklenir.
            </p>
          </div>

          {/* Section 5: Ledger updates */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-900">
            <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <span className="text-violet-500">🔗</span> Değiştirilemezlik (Immutability)
            </h5>
            <p className="text-xs">
              Bir blok zincire eklendiğinde, kendinden önceki bloğun hash değerini içerir. Bu sayede geriye dönük herhangi bir işlem değiştirilmeye çalışılırsa, tüm sonraki blokların hash zinciri bozulur. Blockchain'i güvenli, şeffaf ve geriye dönük değiştirilemez yapan temel güç bu zincir yapısıdır.
            </p>
          </div>

        </div>

        {/* Footer */}
        <button
          onClick={onClose}
          className="mt-6 w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-sm shrink-0"
        >
          Anladım, Kapat
        </button>
      </div>
    </div>
  );
}
