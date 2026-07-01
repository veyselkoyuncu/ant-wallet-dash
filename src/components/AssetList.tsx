"use client";

import React from "react";
import { Asset } from "../types/wallet";

interface AssetListProps {
  assets: Asset[];
  isLoading: boolean;
}

export default function AssetList({ assets, isLoading }: AssetListProps) {
  // Mock Token Icons as SVGs mapping
  const renderTokenIcon = (symbol: string, color: string) => {
    return (
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-inner shrink-0"
        style={{
          backgroundColor: color,
          textShadow: "0px 1px 2px rgba(0, 0, 0, 0.2)",
        }}
      >
        {symbol.slice(0, 2)}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Varlıklarınız (Assets)
        </h3>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-900 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="space-y-2">
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-20" />
                  <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-12" />
                </div>
              </div>
              <div className="space-y-2 text-right">
                <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-16 ml-auto" />
                <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-24 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 flex flex-col h-full justify-between">
      <div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Varlıklarınız (Assets)
        </h3>
        
        <div className="divide-y divide-zinc-100 dark:divide-zinc-900/60">
          {assets.map((asset) => {
            const assetTotalValue = asset.balance * asset.priceUsd;
            const isPositive = asset.change24h >= 0;
            
            return (
              <div
                key={asset.id}
                className="flex items-center justify-between py-3.5 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 px-1 rounded-xl transition-all group"
              >
                {/* Left: Icon and Name */}
                <div className="flex items-center gap-3">
                  {renderTokenIcon(asset.symbol, asset.color)}
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 block group-hover:text-violet-500 transition-colors">
                      {asset.name}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                      {asset.symbol}
                    </span>
                  </div>
                </div>

                {/* Right: Balance, Price & Value */}
                <div className="text-right">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 block font-mono">
                    {asset.balance.toLocaleString(undefined, { maximumFractionDigits: 6 })}{" "}
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{asset.symbol}</span>
                  </span>
                  
                  <div className="flex items-center justify-end gap-2 mt-0.5">
                    {/* Price and 24h change */}
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                      ${asset.priceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span
                      className={`text-[10px] font-bold font-mono ${
                        isPositive ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      {asset.change24h.toFixed(1)}%
                    </span>
                  </div>

                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400 block mt-0.5 font-mono">
                    ${assetTotalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {assets.length === 0 && (
        <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">
          Cüzdanda varlık bulunamadı.
        </div>
      )}
    </div>
  );
}
