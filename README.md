# Ant Wallet Dash

A crypto wallet dashboard that also teaches how a blockchain transaction works. All data is simulated. The app does not connect to a real wallet or network.

## Features

- **Portfolio overview:** Total balance in USD, 24-hour change and a list of assets (BTC, ETH, SOL, AVAX, LINK).
- **Send form:** Select a token, enter a recipient and an amount. The form validates the address and the balance, including the gas fee.
- **Transaction visualizer:** Each send shows the transaction steps one by one: signing, mempool, gas, mining and confirmation. Each step has a short explanation in Turkish.
- **Transaction history:** Shows sent, received and contract transactions with status, block number and gas fee.
- **Learning modal:** Explains the basic wallet and blockchain concepts.
- **Persistent demo state:** Balances and transactions stay in `localStorage`, so the demo keeps its state after a reload.
- **Dark and light theme** and toast notifications.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Mock API service with simulated network delay (`src/services/mockApi.ts`)

## Project structure

```
app/                Main dashboard page and layout
src/components/     BalanceCard, AssetList, SendForm, TransactionHistory,
                    BlockchainVisualizer, EducationalModal, Toast
src/services/       Mock wallet API (localStorage + simulated delay)
src/types/          Wallet, asset and transaction types
src/utils/          Number and currency formatting
```

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Note

This is a front-end demo. Do not use it to store or send real funds.
