import { Asset, Transaction, WalletSummary } from "../types/wallet";

const MOCK_ADDRESS = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

const DEFAULT_ASSETS: Asset[] = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", balance: 0.85, priceUsd: 95450.0, change24h: 3.8, color: "#F7931A" },
  { id: "eth", symbol: "ETH", name: "Ethereum", balance: 12.4, priceUsd: 2840.5, change24h: -1.2, color: "#627EEA" },
  { id: "sol", symbol: "SOL", name: "Solana", balance: 145.2, priceUsd: 188.75, change24h: 12.4, color: "#14F195" },
  { id: "avax", symbol: "AVAX", name: "Avalanche", balance: 62.0, priceUsd: 32.4, change24h: -2.5, color: "#E84142" },
  { id: "link", symbol: "LINK", name: "Chainlink", balance: 250.0, priceUsd: 18.2, change24h: 0.9, color: "#375BD2" },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    hash: "0x3a9b1c7d8f5e6a2b4c6d8e0f1a3b5c7d9e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b",
    type: "receive",
    token: "ETH",
    amount: 2.5,
    amountUsd: 7101.25,
    fromAddress: "0x8a9B3f1401B5f6d8976F71C7656EC7ab88b098de",
    toAddress: MOCK_ADDRESS,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    status: "completed",
    blockNumber: 19485721,
    gasFee: 4.25,
  },
  {
    id: "tx-2",
    hash: "0x5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e",
    type: "send",
    token: "BTC",
    amount: 0.05,
    amountUsd: 4772.5,
    fromAddress: MOCK_ADDRESS,
    toAddress: "0x3dF5c7d9e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    status: "completed",
    blockNumber: 843921,
    gasFee: 12.5,
  },
  {
    id: "tx-3",
    hash: "0x9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a",
    type: "contract",
    token: "SOL",
    amount: 5.0,
    amountUsd: 943.75,
    fromAddress: MOCK_ADDRESS,
    toAddress: "0xUniswapRouterV3ContractAddressxxxxxxxxxxxxx",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    status: "completed",
    blockNumber: 26490382,
    gasFee: 0.15,
  },
];

// Helper functions for LocalStorage
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading key ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const setStorageItem = <T>(key: string, value: T): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting key ${key} in localStorage:`, error);
  }
};

// Simulated Network Latency Helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  // Get Wallet Address & summary
  getWalletSummary: async (): Promise<WalletSummary> => {
    await delay(800);
    const assets = getStorageItem<Asset[]>("ant_wallet_assets", DEFAULT_ASSETS);
    
    const totalBalanceUsd = assets.reduce((sum, asset) => sum + asset.balance * asset.priceUsd, 0);
    
    // Calculate average 24h change weighted by asset values
    const totalWeightedChange = assets.reduce((sum, asset) => {
      const value = asset.balance * asset.priceUsd;
      return sum + value * asset.change24h;
    }, 0);
    
    const change24h = totalBalanceUsd > 0 ? totalWeightedChange / totalBalanceUsd : 0;

    return {
      address: MOCK_ADDRESS,
      totalBalanceUsd,
      change24h,
    };
  },

  // Get current asset balances
  getAssets: async (): Promise<Asset[]> => {
    await delay(1000);
    return getStorageItem<Asset[]>("ant_wallet_assets", DEFAULT_ASSETS);
  },

  // Get transaction history
  getTransactionHistory: async (): Promise<Transaction[]> => {
    await delay(900);
    const txs = getStorageItem<Transaction[]>("ant_wallet_transactions", DEFAULT_TRANSACTIONS);
    // Sort transactions by date descending (newest first)
    return txs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  // Initialize a new transaction (sets to 'pending')
  sendTransaction: async (
    toAddress: string,
    tokenSymbol: string,
    amount: number
  ): Promise<Transaction> => {
    await delay(500); // Quick validation delay
    
    const assets = getStorageItem<Asset[]>("ant_wallet_assets", DEFAULT_ASSETS);
    const asset = assets.find((a) => a.symbol === tokenSymbol);

    if (!asset) {
      throw new Error(`Token ${tokenSymbol} not found.`);
    }

    if (asset.balance < amount) {
      throw new Error("Insufficient balance.");
    }

    const txs = getStorageItem<Transaction[]>("ant_wallet_transactions", DEFAULT_TRANSACTIONS);
    
    // Generate a mock hash
    const randomHex = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    const hash = `0x${randomHex}`;
    
    // Define mock gas fee (in USD value)
    let gasFee = 1.5; // default $1.50 gas
    if (tokenSymbol === "ETH") gasFee = 3.5;
    else if (tokenSymbol === "BTC") gasFee = 8.0;
    else if (tokenSymbol === "SOL") gasFee = 0.05;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      hash,
      type: "send",
      token: tokenSymbol,
      amount,
      amountUsd: amount * asset.priceUsd,
      fromAddress: MOCK_ADDRESS,
      toAddress,
      timestamp: new Date().toISOString(),
      status: "pending",
      gasFee,
    };

    // Save pending transaction
    setStorageItem("ant_wallet_transactions", [...txs, newTx]);

    return newTx;
  },

  // Confirm a pending transaction (updates balance and status to completed)
  confirmPendingTransaction: async (txHash: string): Promise<Transaction> => {
    await delay(500);
    const txs = getStorageItem<Transaction[]>("ant_wallet_transactions", DEFAULT_TRANSACTIONS);
    const txIndex = txs.findIndex((t) => t.hash === txHash);

    if (txIndex === -1) {
      throw new Error("Transaction not found.");
    }

    const tx = txs[txIndex];
    if (tx.status !== "pending") {
      return tx; // Already processed
    }

    // Deduct balance from the asset
    const assets = getStorageItem<Asset[]>("ant_wallet_assets", DEFAULT_ASSETS);
    const updatedAssets = assets.map((asset) => {
      if (asset.symbol === tx.token) {
        // Gas is also paid in the token, convert gasFee USD to token amount
        const gasInToken = tx.gasFee / asset.priceUsd;
        const totalDeduction = tx.amount + gasInToken;
        return {
          ...asset,
          balance: Math.max(0, asset.balance - totalDeduction),
        };
      }
      return asset;
    });

    // Update assets in local storage
    setStorageItem("ant_wallet_assets", updatedAssets);

    // Update transaction to completed
    const updatedTx: Transaction = {
      ...tx,
      status: "completed",
      blockNumber: Math.floor(Math.random() * 1000000) + 18000000, // mock block number
      timestamp: new Date().toISOString(), // Update timestamp to confirmation time
    };

    txs[txIndex] = updatedTx;
    setStorageItem("ant_wallet_transactions", txs);

    return updatedTx;
  },

  // Reset wallet to defaults
  resetWallet: async (): Promise<void> => {
    await delay(600);
    if (typeof window !== "undefined") {
      localStorage.removeItem("ant_wallet_assets");
      localStorage.removeItem("ant_wallet_transactions");
    }
  },
};
