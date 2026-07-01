"use client";

import React, { useState } from "react";
import { Transaction } from "../types/wallet";
import { formatAddress, copyToClipboard } from "../utils/format";

interface TransactionHistoryProps {
  transactions: Transaction[];
  isLoading: boolean;
  onToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function TransactionHistory({ transactions, isLoading, onToast }: TransactionHistoryProps) {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const handleCopyText = async (text: string, label: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      onToast(`${label} panoya kopyalandı!`, "success");
    }
  };

  const getStatusBadge = (status: Transaction["status"]) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Başarılı
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            Bekliyor (Mempool)
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Başarısız
          </span>
        );
      default:
        return null;
    }
  };

  const getTxTypeDetails = (type: Transaction["type"]) => {
    switch (type) {
      case "send":
        return {
          label: "Gönderilen",
          color: "text-rose-500 bg-rose-500/10 border-rose-500/20",
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 12H8m0 0l4 4m-4-4l4-4" />
            </svg>
          ),
        };
      case "receive":
        return {
          label: "Alınan",
          color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h8m0 0l-4-4m4 4l-4 4" />
            </svg>
          ),
        };
      case "contract":
        return {
          label: "Akıllı Sözleşme",
          color: "text-violet-500 bg-violet-500/10 border-violet-500/20",
          icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          ),
        };
      default:
        return {
          label: "İşlem",
          color: "text-zinc-500 bg-zinc-500/10 border-zinc-500/20",
          icon: null,
        };
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 animate-pulse">
        <div className="h-6 bg-zinc-200 dark:bg-zinc-800 rounded w-1/4 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-12 bg-zinc-100 dark:bg-zinc-900 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
        İşlem Geçmişi (Transactions)
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-950 pb-2">
              <th className="py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider w-1/4">
                İşlem Tipi
              </th>
              <th className="py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider w-1/4">
                Miktar / Değer
              </th>
              <th className="py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider w-1/5">
                Gönderen / Alıcı
              </th>
              <th className="py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider w-1/5">
                Tx Hash
              </th>
              <th className="py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider w-1/6 text-right">
                Durum
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50 dark:divide-zinc-900/60">
            {transactions.map((tx) => {
              const details = getTxTypeDetails(tx.type);
              const isSend = tx.type === "send";
              const isContract = tx.type === "contract";
              
              return (
                <tr
                  key={tx.id}
                  className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors"
                >
                  {/* Type */}
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${details.color}`}>
                        {details.icon}
                      </div>
                      <div>
                        <span className="font-bold text-sm text-zinc-800 dark:text-zinc-100 block">
                          {details.label}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          {formatDate(tx.timestamp)}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Value */}
                  <td className="py-3">
                    <span
                      className={`font-mono text-sm font-bold block ${
                        isSend || isContract
                          ? "text-zinc-800 dark:text-zinc-200"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {isSend || isContract ? "-" : "+"}
                      {tx.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {tx.token}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      ~${tx.amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </td>

                  {/* Addr */}
                  <td className="py-3">
                    <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {isSend || isContract ? formatAddress(tx.toAddress, 4) : formatAddress(tx.fromAddress, 4)}
                    </span>
                  </td>

                  {/* Hash */}
                  <td className="py-3">
                    <button
                      onClick={() => setSelectedTx(tx)}
                      className="font-mono text-xs text-violet-500 hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300 hover:underline cursor-pointer"
                      title="Blok Kaşifini Aç"
                    >
                      {formatAddress(tx.hash, 5)}
                    </button>
                  </td>

                  {/* Status */}
                  <td className="py-3 text-right">{getStatusBadge(tx.status)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {transactions.length === 0 && (
        <div className="text-center py-10 text-zinc-400 dark:text-zinc-500 text-sm">
          Henüz işlem yapılmadı.
        </div>
      )}

      {/* Block Explorer Details Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 animate-scale-in text-left">
            <div className="flex justify-between items-start border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-4">
              <div>
                <span className="text-[10px] font-semibold text-violet-500 dark:text-violet-400 uppercase tracking-widest font-mono">
                  Mock Blockchain Explorer
                </span>
                <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  İşlem Detayları
                </h4>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-zinc-600 dark:text-zinc-300">
              {/* Tx Hash */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-zinc-400">İşlem Hash (TxHash):</span>
                <div className="col-span-2 flex items-center gap-2">
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 break-all select-all font-bold">
                    {selectedTx.hash}
                  </span>
                  <button
                    onClick={() => handleCopyText(selectedTx.hash, "İşlem Hash")}
                    className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Status */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">Durum (Status):</span>
                <span className="col-span-2 font-bold">{getStatusBadge(selectedTx.status)}</span>
              </div>

              {/* Block number */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">Blok Yüksekliği:</span>
                <span className="col-span-2 font-mono text-zinc-900 dark:text-zinc-100 font-bold">
                  {selectedTx.blockNumber ? `#${selectedTx.blockNumber}` : "Pending (Henüz Madencilik Yapılmadı)"}
                </span>
              </div>

              {/* Timestamp */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">Zaman Damgası:</span>
                <span className="col-span-2 font-medium">
                  {new Date(selectedTx.timestamp).toLocaleString("tr-TR")}
                </span>
              </div>

              <hr className="border-zinc-100 dark:border-zinc-900" />

              {/* From */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-zinc-400">Gönderen (From):</span>
                <div className="col-span-2 flex items-center gap-2">
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 break-all select-all">
                    {selectedTx.fromAddress}
                  </span>
                  <button
                    onClick={() => handleCopyText(selectedTx.fromAddress, "Gönderen adresi")}
                    className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* To */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-zinc-400">Alıcı (To):</span>
                <div className="col-span-2 flex items-center gap-2">
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 break-all select-all">
                    {selectedTx.toAddress}
                  </span>
                  <button
                    onClick={() => handleCopyText(selectedTx.toAddress, "Alıcı adresi")}
                    className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
              </div>

              <hr className="border-zinc-100 dark:border-zinc-900" />

              {/* Value */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">Değer (Value):</span>
                <span className="col-span-2 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedTx.amount} {selectedTx.token} (~${selectedTx.amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                </span>
              </div>

              {/* Gas fee */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">İşlem Gas Ücreti:</span>
                <span className="col-span-2 font-mono font-bold text-zinc-700 dark:text-zinc-300">
                  ${selectedTx.gasFee.toFixed(2)} USD
                </span>
              </div>

              {/* Nonce */}
              <div className="grid grid-cols-3">
                <span className="text-zinc-400">Nonce:</span>
                <span className="col-span-2 font-mono text-zinc-500 font-semibold">
                  {Math.floor(selectedTx.hash.charCodeAt(4) * 1.5)}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTx(null)}
              className="mt-6 w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold py-2.5 rounded-xl cursor-pointer transition-colors text-sm"
            >
              Kaşifi Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
