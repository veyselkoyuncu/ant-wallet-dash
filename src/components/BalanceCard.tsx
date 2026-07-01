"use client";

import React, { useState } from "react";
import { WalletSummary } from "../types/wallet";
import { formatAddress, copyToClipboard } from "../utils/format";

interface BalanceCardProps {
  summary: WalletSummary | null;
  isLoading: boolean;
  onSendClick: () => void;
  onToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function BalanceCard({ summary, isLoading, onSendClick, onToast }: BalanceCardProps) {
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!summary) return;
    const success = await copyToClipboard(summary.address);
    if (success) {
      setIsCopied(true);
      onToast("Cüzdan adresi panoya kopyalandı!", "success");
      setTimeout(() => setIsCopied(false), 2000);
    } else {
      onToast("Kopyalama başarısız oldu.", "error");
    }
  };

  const isPositive = summary ? summary.change24h >= 0 : true;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-violet-950/5 flex flex-col justify-between min-h-[220px]">
      {/* Background Decorative Glow in Dark Mode */}
      <div className="absolute -right-20 -top-20 -z-10 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl dark:flex" />

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3" />
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded w-2/3" />
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/4" />
          <div className="flex gap-2 pt-2">
            <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
            <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
          </div>
        </div>
      ) : (
        <>
          {/* Top Row: Address and Copy Button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Simüle Edilmiş Cüzdan
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] font-mono bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                title="Adresi Kopyala"
              >
                <span>{summary ? formatAddress(summary.address, 6) : "0x000...000"}</span>
                {isCopied ? (
                  <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                )}
              </button>
            </div>
            {/* 24h Change badge */}
            <div
              className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                isPositive
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
              }`}
            >
              <span>{isPositive ? "▲" : "▼"}</span>
              <span>{summary ? Math.abs(summary.change24h).toFixed(2) : "0.00"}%</span>
              <span className="text-[10px] font-medium opacity-75">24s</span>
            </div>
          </div>

          {/* Middle Row: Balance display and trend line */}
          <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4 my-3">
            <div>
              <span className="text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block font-bold mb-1">
                TOPLAM PORTFÖY DEĞERİ
              </span>
              <span className="text-3xl md:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight">
                ${summary ? summary.totalBalanceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
              </span>
            </div>

            {/* Sparkline chart component */}
            <div className="h-16 w-full opacity-80 flex items-center justify-end">
              <svg className="w-full max-w-[180px] h-12 overflow-visible" viewBox="0 0 100 30">
                <defs>
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isPositive ? "#10b981" : "#f43f5e"} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={isPositive ? "#10b981" : "#f43f5e"} stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area path */}
                <path
                  d={
                    isPositive
                      ? "M 0 25 Q 20 18 40 22 T 80 8 T 100 5 L 100 30 L 0 30 Z"
                      : "M 0 5 Q 20 10 40 8 T 80 20 T 100 25 L 100 30 L 0 30 Z"
                  }
                  fill="url(#chartGlow)"
                />
                {/* Line path */}
                <path
                  d={
                    isPositive
                      ? "M 0 25 Q 20 18 40 22 T 80 8 T 100 5"
                      : "M 0 5 Q 20 10 40 8 T 80 20 T 100 25"
                  }
                  fill="none"
                  stroke={isPositive ? "#10b981" : "#f43f5e"}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Bottom Row: Quick actions */}
          <div className="flex gap-3 border-t border-zinc-100 dark:border-zinc-900/60 pt-4 mt-2">
            <button
              onClick={onSendClick}
              className="flex-1 flex items-center justify-center gap-2 font-semibold bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 px-4 py-2.5 rounded-xl shadow-lg transition-all text-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Gönder (Send)
            </button>
            <button
              onClick={() => setShowReceiveModal(true)}
              className="flex-1 flex items-center justify-center gap-2 font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all text-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Alıcı (Receive)
            </button>
          </div>
        </>
      )}

      {/* Receive Modal */}
      {showReceiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 animate-scale-in text-center">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Fon/Token Al
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Bu adrese desteklenen kripto varlıkları gönderebilirsiniz.
            </p>

            {/* Generated Mock QR Code */}
            <div className="mx-auto w-40 h-40 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-3 relative mb-6">
              {/* Outer grid nodes */}
              <div className="grid grid-cols-4 gap-2 w-full h-full opacity-80">
                {/* Visual grid elements representing a QR Code */}
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-transparent" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-transparent" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-transparent" />

                <div className="bg-transparent" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />

                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-transparent" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
                <div className="bg-zinc-950 dark:bg-white rounded-sm" />
              </div>
              <div className="absolute inset-0 m-auto w-10 h-10 bg-white dark:bg-zinc-950 rounded-lg flex items-center justify-center shadow-lg border border-zinc-200 dark:border-zinc-800">
                <span className="font-extrabold text-xs text-violet-600 dark:text-violet-400 font-sans">ANT</span>
              </div>
            </div>

            {/* Formatted Address Box */}
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl flex items-center justify-between mb-6">
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-300 break-all select-all pr-2">
                {summary?.address}
              </span>
              <button
                onClick={handleCopy}
                className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 shrink-0 cursor-pointer"
                title="Kopyala"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
              </button>
            </div>

            <button
              onClick={() => setShowReceiveModal(false)}
              className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-sm"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
