export type PaymentState = 'draft' | 'quoted' | 'broadcasting' | 'confirmed' | 'failed';
export type Currency = 'EUR' | 'USD' | 'USDC';
export type Network = 'EVM_L2' | 'SUI';
export type Priority = 'COST' | 'TIME';

export type Quote = {
  id: string;
  amount: number;
  currency: Currency;
  network: Network;
  priority: Priority;
  fee: number;
  total: number;
  etaSec: number;
  route: string;
  expiresAt: number;
};

export type Payment = {
  id: string;
  quoteId: string;
  to: string;
  memo?: string;
  state: PaymentState;
  txHash?: string;
  createdAt: string;
  currency: Currency;
  amount: number;
  network: Network;
  fee: number;
  total: number;
  route: string;
  priority: Priority;
  updatedAt?: string;
};

export type PaymentStatusResponse = {
  id: string;
  state: PaymentState;
  txHash?: string;
  timeline: TimelineStep[];
  updatedAt: string;
};

export type TimelineStep = {
  state: PaymentState;
  timestamp: string;
  description: string;
};

export type PaymentFilters = {
  state?: PaymentState;
  network?: Network;
  currency?: Currency;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
};