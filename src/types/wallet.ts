export type TransactionType = "send" | "receive" | "contract";
export type TransactionStatus = "pending" | "completed" | "failed";

export interface Transaction {
  id: string;
  hash: string;
  type: TransactionType;
  token: string;
  amount: number;
  amountUsd: number;
  fromAddress: string;
  toAddress: string;
  timestamp: string;
  status: TransactionStatus;
  blockNumber?: number;
  gasFee: number; // in USD
}

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  priceUsd: number;
  change24h: number; // Percentage, e.g., 2.5 for +2.5%
  color: string; // e.g., "#F7931A" for BTC
}

export interface WalletSummary {
  address: string;
  totalBalanceUsd: number;
  change24h: number;
}
