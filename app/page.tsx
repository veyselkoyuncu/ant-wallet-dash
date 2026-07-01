"use client";

import React, { useState, useEffect } from "react";
import { mockApi } from "../src/services/mockApi";
import { Asset, Transaction, WalletSummary } from "../src/types/wallet";
import BalanceCard from "../src/components/BalanceCard";
import AssetList from "../src/components/AssetList";
import SendForm from "../src/components/SendForm";
import TransactionHistory from "../src/components/TransactionHistory";
import BlockchainVisualizer from "../src/components/BlockchainVisualizer";
import EducationalModal from "../src/components/EducationalModal";
import ToastContainer, { ToastItem, ToastType } from "../src/components/Toast";

export default function Home() {
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals & Visualizer State
  const [activeMiningTx, setActiveMiningTx] = useState<Transaction | null>(null);
  const [isMiningOpen, setIsMiningOpen] = useState(false);
  const [isEduOpen, setIsEduOpen] = useState(false);

  // Toast System State
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(true);

  // Initialize Dark Mode & Load Wallet Data
  useEffect(() => {
    // Default to dark mode
    const savedTheme = localStorage.getItem("theme") || "dark";
    setDarkMode(savedTheme === "dark");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    loadWalletData();
  }, []);

  const loadWalletData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const [walletSummary, walletAssets, walletTxs] = await Promise.all([
        mockApi.getWalletSummary(),
        mockApi.getAssets(),
        mockApi.getTransactionHistory(),
      ]);

      setSummary(walletSummary);
      setAssets(walletAssets);
      setTransactions(walletTxs);
    } catch (err) {
      addToast("Cüzdan verileri yüklenirken hata oluştu.", "error");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleToggleTheme = () => {
    const newTheme = !darkMode ? "dark" : "light";
    setDarkMode(!darkMode);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    addToast(`${newTheme === "dark" ? "Karanlık" : "Aydınlık"} mod etkinleştirildi.`, "info");
  };

  const handleResetWallet = async () => {
    if (window.confirm("Cüzdan bakiyelerini ve işlem geçmişini varsayılana sıfırlamak istiyor musunuz?")) {
      setIsLoading(true);
      try {
        await mockApi.resetWallet();
        addToast("Cüzdan başarıyla sıfırlandı!", "success");
        await loadWalletData();
      } catch (err) {
        addToast("Sıfırlama başarısız.", "error");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Toast Helpers
  const addToast = (message: string, type: ToastType) => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Send Transaction Handler (Pre-mining pending state)
  const handleSendTransaction = async (
    toAddress: string,
    tokenSymbol: string,
    amount: number
  ): Promise<Transaction> => {
    try {
      const pendingTx = await mockApi.sendTransaction(toAddress, tokenSymbol, amount);

      // Update local transaction state immediately so it shows as 'pending'
      setTransactions((prev) => [pendingTx, ...prev]);

      // Re-fetch summary quietly so user can see it processing (optional, we update confirmed later)
      loadWalletData(true);

      return pendingTx;
    } catch (err: any) {
      throw err;
    }
  };

  // Triggered when SendForm succeeds
  const handleMiningTrigger = (tx: Transaction) => {
    setActiveMiningTx(tx);
    setIsMiningOpen(true);
  };

  // Callback when Blockchain visualizer finishes the mining consensus loop
  const handleMiningFinished = async (txHash: string) => {
    try {
      // Confirm the transaction via API (updates status & deducts balance)
      await mockApi.confirmPendingTransaction(txHash);

      // Reload wallet states to reflect final balances and block height
      await loadWalletData(true);

      addToast("İşlem onaylandı! Blok başarıyla zincire eklendi. 🎉", "success");
    } catch (err) {
      addToast("İşlem onaylanırken blockchain hatası oluştu.", "error");
    }
  };

  const scrollToSendForm = () => {
    const element = document.getElementById("send-form-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="flex-1 bg-zinc-50 text-zinc-900 dark:bg-[#030303] dark:text-zinc-100 min-h-screen pb-16 transition-colors duration-300">

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/70 dark:bg-black/70 border-b border-zinc-200 dark:border-zinc-900/60 px-4 md:px-8 py-4 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-violet-500/20">
              ☥
            </div>
            <span className="font-extrabold text-base md:text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-50 dark:to-zinc-400 bg-clip-text text-transparent">
              Ant Wallet Dash
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Academic Guide Toggle */}
            <button
              onClick={() => setIsEduOpen(true)}
              className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/20 text-violet-600 dark:text-violet-400 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>Nasıl Çalışır?</span>
            </button>

            {/* Reset State Button */}
            <button
              onClick={handleResetWallet}
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
              title="Cüzdanı Sıfırla"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.21" />
              </svg>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={handleToggleTheme}
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
              title={darkMode ? "Aydınlık Mod" : "Karanlık Mod"}
            >
              {darkMode ? (
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m2.828 0l-.707-.707m12.728-12.728l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 mt-6 space-y-6">

        {/* Top Notification bar when loading silently */}
        {isRefreshing && (
          <div className="w-full text-center text-xs py-1.5 rounded-xl bg-violet-500/10 text-violet-500 animate-pulse border border-violet-500/10 font-medium">
            Blockchain senkronize ediliyor... 🔄
          </div>
        )}

        {/* Dashboard 3-Column/Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Column 1 & 2: Balance, Operations */}
          <div className="lg:col-span-2 space-y-6">

            {/* Balance Card Component */}
            <BalanceCard
              summary={summary}
              isLoading={isLoading}
              onSendClick={scrollToSendForm}
              onToast={addToast}
            />

            {/* Send Form Component */}
            <div id="send-form-section">
              {isLoading ? (
                <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 animate-pulse h-[300px]" />
              ) : (
                <SendForm
                  assets={assets}
                  onSend={handleSendTransaction}
                  onMiningTrigger={handleMiningTrigger}
                  onToast={addToast}
                />
              )}
            </div>

          </div>

          {/* Column 3: Asset List */}
          <div className="lg:col-span-1">
            <AssetList assets={assets} isLoading={isLoading} />
          </div>

        </div>

        {/* Transaction History Section */}
        <TransactionHistory
          transactions={transactions}
          isLoading={isLoading}
          onToast={addToast}
        />

      </main>

      {/* Step-by-Step Blockchain Mining Simulation Overlay */}
      <BlockchainVisualizer
        transaction={activeMiningTx}
        isOpen={isMiningOpen}
        onClose={() => {
          setIsMiningOpen(false);
          setActiveMiningTx(null);
        }}
        onMiningFinished={handleMiningFinished}
      />

      {/* Educational Learning Overlay */}
      <EducationalModal
        isOpen={isEduOpen}
        onClose={() => setIsEduOpen(false)}
      />

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-zinc-400 dark:text-zinc-600">
        <p>Ant Wallet Dash - Blockchain mantığını öğretmek amacıyla tasarlanmıştır.</p>
        <p className="mt-1 font-mono text-[10px] opacity-75">Sözleşme Adresleri ve İşlemler tamamen hayalidir.</p>
      </footer>

    </div>
  );
}

