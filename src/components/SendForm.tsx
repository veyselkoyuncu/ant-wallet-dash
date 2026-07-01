"use client";

import React, { useState, useEffect } from "react";
import { Asset, Transaction } from "../types/wallet";

interface SendFormProps {
  assets: Asset[];
  onSend: (toAddress: string, tokenSymbol: string, amount: number) => Promise<Transaction>;
  onMiningTrigger: (tx: Transaction) => void;
  onToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function SendForm({ assets, onSend, onMiningTrigger, onToast }: SendFormProps) {
  const [selectedSymbol, setSelectedSymbol] = useState("ETH");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ recipient?: string; amount?: string }>({});

  const selectedAsset = assets.find((a) => a.symbol === selectedSymbol) || assets[0];

  // Set default selected asset if ETH isn't loaded yet
  useEffect(() => {
    if (assets.length > 0 && !assets.some((a) => a.symbol === selectedSymbol)) {
      setSelectedSymbol(assets[0].symbol);
    }
  }, [assets, selectedSymbol]);

  // Gas Fee Calculation
  const getGasFeeUsd = (symbol: string) => {
    if (symbol === "BTC") return 8.0;
    if (symbol === "ETH") return 3.5;
    if (symbol === "SOL") return 0.05;
    return 1.5; // AVAX, LINK
  };

  const gasFeeUsd = getGasFeeUsd(selectedSymbol);
  const gasInToken = selectedAsset ? gasFeeUsd / selectedAsset.priceUsd : 0;

  // Validate Form
  const validate = (): boolean => {
    const newErrors: { recipient?: string; amount?: string } = {};

    // Validate Address: 0x followed by 40 hex characters
    const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
    if (!recipient) {
      newErrors.recipient = "Alıcı adresi gereklidir.";
    } else if (!ethAddressRegex.test(recipient)) {
      newErrors.recipient = "Geçersiz EVM adresi (0x... ve 42 karakter olmalıdır).";
    }

    // Validate Amount
    const parsedAmount = parseFloat(amount);
    if (!amount) {
      newErrors.amount = "Miktar gereklidir.";
    } else if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = "Miktar sıfırdan büyük olmalıdır.";
    } else if (selectedAsset) {
      const totalRequired = parsedAmount + gasInToken;
      if (totalRequired > selectedAsset.balance) {
        newErrors.amount = `Yetersiz bakiye! İşlem + Gas ücreti (${gasInToken.toFixed(6)} ${selectedSymbol}) bakiyenizi aşmaktadır.`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const parsedAmount = parseFloat(amount);
      const pendingTx = await onSend(recipient, selectedSymbol, parsedAmount);
      
      // Reset Form fields
      setRecipient("");
      setAmount("");
      
      // Trigger the interactive mining screen
      onMiningTrigger(pendingTx);
    } catch (err: any) {
      onToast(err.message || "İşlem gönderilirken bir hata oluştu.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaxClick = () => {
    if (!selectedAsset) return;
    // Max amount is balance minus estimated gas
    const maxAmount = Math.max(0, selectedAsset.balance - gasInToken);
    setAmount(maxAmount > 0 ? maxAmount.toFixed(6) : "0");
  };

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 flex flex-col justify-between h-full">
      <div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Transfer Simülasyonu (Send)
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Asset Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
              Varlık Seçin
            </label>
            <div className="grid grid-cols-5 gap-2">
              {assets.map((asset) => (
                <button
                  type="button"
                  key={asset.id}
                  onClick={() => setSelectedSymbol(asset.symbol)}
                  className={`py-2 rounded-xl text-center border font-bold text-xs font-mono transition-all cursor-pointer ${
                    selectedSymbol === asset.symbol
                      ? "bg-zinc-950 border-zinc-950 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-950 shadow-md"
                      : "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {asset.symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Recipient Address */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
              Alıcı Adresi (0x...)
            </label>
            <input
              type="text"
              placeholder="0x71C7656EC7ab88b098defB751B7401B5..."
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                if (errors.recipient) setErrors((prev) => ({ ...prev, recipient: undefined }));
              }}
              className={`w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all ${
                errors.recipient
                  ? "border-rose-500 focus:ring-rose-500"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            />
            {errors.recipient && (
              <p className="text-[10px] text-rose-500 font-medium mt-1">{errors.recipient}</p>
            )}
          </div>

          {/* Amount input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Miktar
              </label>
              <button
                type="button"
                onClick={handleMaxClick}
                className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
              >
                Max: {selectedAsset ? selectedAsset.balance.toLocaleString(undefined, { maximumFractionDigits: 6 }) : "0"} {selectedSymbol}
              </button>
            </div>
            <div className="relative">
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                className={`w-full px-4 py-2.5 rounded-xl border bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all pr-12 ${
                  errors.amount
                    ? "border-rose-500 focus:ring-rose-500"
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-zinc-400 text-xs">
                {selectedSymbol}
              </span>
            </div>
            {errors.amount && (
              <p className="text-[10px] text-rose-500 font-medium mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Gas & Fee Estimates */}
          <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-900 p-3.5 rounded-xl space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Şebeke İşlem Ücreti (Gas Fee):</span>
              <span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
                ~{gasInToken.toFixed(6)} {selectedSymbol} (${gasFeeUsd.toFixed(2)})
              </span>
            </div>
            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Simüle Edilen Ağ Gecikmesi:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">~10 saniye (5 Adım)</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-zinc-50 py-3 rounded-xl shadow-lg hover:shadow-violet-500/20 transition-all text-sm cursor-pointer flex items-center justify-center gap-2 ${
              isLoading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                İşlem Hazırlanıyor...
              </>
            ) : (
              <>
                İşlemi İmzala ve Gönder 🚀
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
