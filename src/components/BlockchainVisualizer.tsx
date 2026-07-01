"use client";

import React, { useState, useEffect } from "react";
import { Transaction } from "../types/wallet";

interface BlockchainVisualizerProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onMiningFinished: (txHash: string) => void;
}

type StepId = "signing" | "mempool" | "gas" | "mining" | "confirmed";

interface StepDetail {
  id: StepId;
  title: string;
  titleTr: string;
  description: string;
  concept: string;
}

const STEPS: StepDetail[] = [
  {
    id: "signing",
    title: "Cryptographic Signing",
    titleTr: "Kriptografik İmzalama",
    description: "Signing transaction payload with your private key.",
    concept: "Özel anahtarınız (Private Key), transfer talimatını (Gönderen, Alıcı, Miktar) dijital olarak imzalar. Bu imza, işlemi sizin onayladığınızı kanıtlar ve değiştirilmesini engeller. Özel anahtar asla cüzdandan dışarı çıkmaz.",
  },
  {
    id: "mempool",
    title: "Broadcast to Mempool",
    titleTr: "Mempool'a Yayınlama",
    description: "Transaction enters the Memory Pool waiting queue.",
    concept: "İmzalanan işlem peer-to-peer (P2P) ağındaki düğümlere (nodes) yayınlanır. Madenciler tarafından seçilip bir bloğa yazılana kadar bekletildiği geçici havuz olan 'Mempool' (Bellek Havuzu) alanına yerleşir.",
  },
  {
    id: "gas",
    title: "Gas Optimization & Priority",
    titleTr: "Gas Ücreti ve Önceliklendirme",
    description: "Miners select transactions based on gas fee offered.",
    concept: "Blockchain ağında işlem yapmak için işlem gücü (Gas) ödenir. Madenciler blok limitleri nedeniyle kısıtlı alana sahiptir. Bu yüzden, mempool'da bekleyen işlemler arasından en yüksek Gas ücreti teklif edenleri öncelikli olarak seçerler.",
  },
  {
    id: "mining",
    title: "Block Mining & Consensus",
    titleTr: "Blok Madenciliği ve Konsensüs",
    description: "Miners resolve cryptography puzzles to mine a block.",
    concept: "Madenciler işleminizi diğer işlemlerle gruplayıp yeni bir blok oluşturur. Blok zincirinin kurallarına göre Proof of Work (İş Kanıtı) veya Proof of Stake (Hisse Kanıtı) konsensüs mekanizmasını işleterek bloğu doğrularlar.",
  },
  {
    id: "confirmed",
    title: "Chain Integration & Confirmation",
    titleTr: "Blok Zincirine Ekleme & Onay",
    description: "Block is appended. Ledger balance updates globally.",
    concept: "Yeni blok zincirin sonuna eklenir (blok hash'i bir önceki bloğa bağlanır). İşlem artık değiştirilemez (immutable) şekilde dağıtık deftere kaydedilmiştir. Cüzdan bakiyeniz resmen güncellenir.",
  },
];

export default function BlockchainVisualizer({
  transaction,
  isOpen,
  onClose,
  onMiningFinished,
}: BlockchainVisualizerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hashProgress, setHashProgress] = useState("");
  const [blockHash, setBlockHash] = useState("");

  useEffect(() => {
    if (!isOpen || !transaction) {
      setCurrentStepIndex(0);
      setIsPlaying(true);
      return;
    }

    let interval: NodeJS.Timeout;
    
    if (isPlaying) {
      const stepDuration = 2000; // 2 seconds per step
      interval = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < STEPS.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            clearInterval(interval);
            onMiningFinished(transaction.hash);
            return prev;
          }
        });
      }, stepDuration);
    }

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, transaction, onMiningFinished]);

  // Generate random hash numbers during mining step
  useEffect(() => {
    if (STEPS[currentStepIndex].id === "mining" && isPlaying) {
      const hashInterval = setInterval(() => {
        const chars = "0123456789abcdef";
        let tempHash = "000000";
        for (let i = 0; i < 26; i++) {
          tempHash += chars[Math.floor(Math.random() * chars.length)];
        }
        setHashProgress(tempHash + "...");
      }, 80);

      return () => clearInterval(hashInterval);
    } else if (STEPS[currentStepIndex].id === "confirmed") {
      setBlockHash("000000f7d8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5");
    }
  }, [currentStepIndex, isPlaying]);

  if (!isOpen || !transaction) return null;

  const currentStep = STEPS[currentStepIndex];

  const handleSkip = () => {
    setIsPlaying(false);
    setCurrentStepIndex(STEPS.length - 1);
    onMiningFinished(transaction.hash);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-6 md:p-8 shadow-2xl shadow-violet-500/10">
        
        {/* Decorative ambient background glows */}
        <div className="absolute -top-40 -right-40 -z-10 h-80 w-80 rounded-full bg-violet-600/10 blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 -z-10 h-80 w-80 rounded-full bg-cyan-600/10 blur-[100px]" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
          <div>
            <span className="text-xs font-semibold text-violet-400 uppercase tracking-widest">
              Blockchain Live Simulator
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-zinc-100">
              İşlem Yaşam Döngüsü Simülasyonu
            </h2>
          </div>
          {isPlaying && (
            <button
              onClick={handleSkip}
              className="text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Simülasyonu Atla ⏭️
            </button>
          )}
        </div>

        {/* Horizontal Progress Steps */}
        <div className="relative flex items-center justify-between mb-8">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-zinc-800 -translate-y-1/2 -z-10" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-violet-500 to-cyan-500 -translate-y-1/2 -z-10 transition-all duration-500 ease-out"
            style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
          />

          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isActive = idx === currentStepIndex;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs transition-all duration-300 ${
                    isCompleted
                      ? "bg-violet-600 border-violet-500 text-white"
                      : isActive
                      ? "bg-cyan-950 border-cyan-400 text-cyan-400 shadow-lg shadow-cyan-500/20 ring-4 ring-cyan-950"
                      : "bg-zinc-900 border-zinc-800 text-zinc-500"
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={`hidden md:block text-[10px] mt-2 font-medium tracking-tight ${
                    isActive ? "text-cyan-400" : isCompleted ? "text-violet-400" : "text-zinc-600"
                  }`}
                >
                  {step.titleTr}
                </span>
              </div>
            );
          })}
        </div>

        {/* Central Visualization Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[300px] border border-zinc-800 bg-zinc-900/30 rounded-2xl p-6 mb-6">
          
          {/* Left: Animation Panel */}
          <div className="flex flex-col items-center justify-center border border-zinc-800/50 bg-zinc-950/50 rounded-xl p-6 relative overflow-hidden">
            {/* Signing step animation */}
            {currentStep.id === "signing" && (
              <div className="flex flex-col items-center gap-4 animate-fade-in">
                <div className="relative">
                  {/* Glowing padlock */}
                  <div className="w-16 h-16 bg-violet-950/50 border border-violet-500/30 rounded-full flex items-center justify-center text-violet-400 animate-pulse">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  {/* Decorative flying keys */}
                  <div className="absolute -top-2 -right-2 animate-bounce">🔑</div>
                </div>
                <div className="text-center">
                  <div className="font-mono text-xs text-zinc-500 truncate max-w-[200px]">
                    Payload: {transaction.hash.slice(0, 16)}...
                  </div>
                  <div className="font-mono text-[10px] text-violet-400 mt-1 animate-pulse">
                    Sign: 0x8dfb342...9ce30
                  </div>
                </div>
              </div>
            )}

            {/* Mempool step animation */}
            {currentStep.id === "mempool" && (
              <div className="flex flex-col items-center gap-4 w-full animate-fade-in">
                {/* Visual of mempool queue */}
                <div className="w-full flex justify-center gap-2 relative">
                  {/* Other pending transactions floating */}
                  <div className="w-10 h-6 bg-zinc-900 border border-zinc-800 text-[8px] font-mono rounded flex items-center justify-center text-zinc-600 absolute -top-4 left-6 animate-pulse">
                    0x2a9..
                  </div>
                  <div className="w-10 h-6 bg-zinc-900 border border-zinc-800 text-[8px] font-mono rounded flex items-center justify-center text-zinc-600 absolute -bottom-4 right-6 animate-pulse">
                    0xf81..
                  </div>
                  {/* Our transaction entering */}
                  <div className="px-3 py-1.5 bg-cyan-950/60 border border-cyan-500/40 text-[10px] font-mono rounded-lg flex flex-col items-center text-cyan-300 shadow-md shadow-cyan-500/10 animate-bounce">
                    <span className="font-bold">TX ({transaction.token})</span>
                    <span>{transaction.amount} {transaction.token}</span>
                  </div>
                </div>
                <div className="mt-8 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/20 text-[10px] font-mono uppercase tracking-widest animate-pulse">
                    Mempool Queue: 42 Pending
                  </span>
                </div>
              </div>
            )}

            {/* Gas optimization step animation */}
            {currentStep.id === "gas" && (
              <div className="flex flex-col items-center gap-3 w-full animate-fade-in">
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Low Gas (Slow)</span>
                    <span className="font-mono text-zinc-500">$0.10</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-800" style={{ width: "30%" }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-cyan-400 font-bold">
                    <span>Your TX Gas (Standard)</span>
                    <span className="font-mono text-cyan-300">${transaction.gasFee.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400" style={{ width: "65%" }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-violet-400">
                    <span>Priority Fee (Instant)</span>
                    <span className="font-mono text-violet-300">$25.00</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-violet-600 to-pink-500 animate-pulse" style={{ width: "95%" }} />
                  </div>
                </div>
                <p className="text-[10px] text-zinc-500 text-center mt-2">
                  İşleminiz {transaction.gasFee > 2 ? "yüksek" : "normal"} gas ücretiyle sıraya alındı. Madenci önceliği: Orta-Yüksek.
                </p>
              </div>
            )}

            {/* Mining step animation */}
            {currentStep.id === "mining" && (
              <div className="flex flex-col items-center gap-4 animate-fade-in">
                {/* 3D-like rotating block */}
                <div className="w-16 h-16 bg-gradient-to-tr from-cyan-950 to-violet-950 border-2 border-cyan-400 rounded-xl flex items-center justify-center text-cyan-300 shadow-xl shadow-cyan-500/20 animate-spin">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                
                <div className="text-center w-full max-w-[200px]">
                  <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                    Solving Consensus Puzzle...
                  </div>
                  <div className="font-mono text-[10px] text-cyan-400 bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800 mt-2 truncate">
                    {hashProgress || "Computing Nonce..."}
                  </div>
                </div>
              </div>
            )}

            {/* Confirmed step animation */}
            {currentStep.id === "confirmed" && (
              <div className="flex flex-col items-center gap-3 animate-fade-in">
                {/* Chain Integration graphic */}
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center text-zinc-500">
                    N-1
                  </div>
                  <div className="h-0.5 w-6 bg-violet-500" />
                  <div className="w-12 h-12 bg-emerald-950 border-2 border-emerald-500 rounded-xl flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20 animate-bounce">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="h-0.5 w-6 bg-zinc-800" />
                  <div className="w-10 h-10 bg-zinc-950 border border-zinc-900 rounded-lg flex items-center justify-center text-zinc-700">
                    N+1
                  </div>
                </div>
                <div className="text-center mt-2 w-full max-w-[200px]">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    Blok Eklendi #{transaction.blockNumber || 19485722}
                  </span>
                  <div className="font-mono text-[8px] text-zinc-500 truncate mt-2">
                    Hash: {blockHash}
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Right: Explanatory Content */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
                  Adım {currentStepIndex + 1}: {currentStep.title}
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-200 mb-3">
                {currentStep.titleTr}
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                {currentStep.concept}
              </p>
            </div>

            {/* Step Stats details */}
            <div className="border-t border-zinc-800/80 pt-4 mt-4 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-zinc-500 block">Token / Miktar</span>
                <span className="font-medium text-zinc-200">
                  {transaction.amount} {transaction.token} (~${transaction.amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Gas Ücreti</span>
                <span className="font-medium text-zinc-200">${transaction.gasFee.toFixed(2)} USD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3">
          {!isPlaying && (
            <button
              onClick={onClose}
              className="w-full md:w-auto font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-zinc-50 px-6 py-3 rounded-xl shadow-lg hover:shadow-violet-500/20 transition-all cursor-pointer text-center"
            >
              Tamamlandı - Dashboard'a Dön
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
