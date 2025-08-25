import { Quote, Payment, PaymentStatusResponse, PaymentFilters } from '@/types/payment';

const API_BASE = '/api/payments';

export async function getQuote(params: {
  amount: number;
  currency: string;
  network: string;
  priority: string;
}): Promise<Quote> {
  const response = await fetch(`${API_BASE}/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to get quote');
  }

  return response.json();
}

export async function confirmPayment(params: {
  quoteId: string;
  to: string;
  memo?: string;
}): Promise<Payment> {
  const response = await fetch(`${API_BASE}/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error('Failed to confirm payment');
  }

  return response.json();
}

export async function getPayment(id: string): Promise<Payment> {
  const response = await fetch(`${API_BASE}/${id}`);

  if (!response.ok) {
    throw new Error('Failed to get payment');
  }

  return response.json();
}

export async function getPaymentStatus(id: string): Promise<PaymentStatusResponse> {
  const response = await fetch(`${API_BASE}/${id}/status`);

  if (!response.ok) {
    throw new Error('Failed to get payment status');
  }

  return response.json();
}

// Mock data generator
const generateMockPayments = (count: number = 50): Payment[] => {
  const currencies = ['USD', 'EUR', 'BTC', 'ETH', 'USDT'];
  const networks = ['bitcoin', 'ethereum', 'polygon', 'bsc', 'solana'];
  const states = ['confirmed', 'broadcasting', 'failed', 'quoted', 'draft'];
  const addresses = [
    '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    '0x742d35cc6966c4c4c3c5fb04b98e0fb8e3f0b8f7',
    'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    '0x8ba1f109551bD432803012645Hac136c44661c93',
    'DQyrAcey1FHiK3bL4Z8RWC6F5D4z3t7Q5zMfXzLZvbQ7'
  ];

  return Array.from({ length: count }, (_, i) => ({
    id: `payment_${i + 1}`,
    quoteId: `quote_${i + 1}`,
    amount: Math.floor(Math.random() * 10000) + 100,
    currency: currencies[Math.floor(Math.random() * currencies.length)],
    network: networks[Math.floor(Math.random() * networks.length)],
    to: addresses[Math.floor(Math.random() * addresses.length)],
    state: states[Math.floor(Math.random() * states.length)] as any,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    txHash: Math.random() > 0.3 ? `0x${Math.random().toString(16).substring(2, 66)}` : undefined,
    memo: Math.random() > 0.7 ? `Payment for order #${Math.floor(Math.random() * 10000)}` : undefined,
    fee: Math.floor(Math.random() * 50) + 5,
    estimatedConfirmationTime: Math.floor(Math.random() * 30) + 5
  }));
};

export async function getPaymentHistory(filters: PaymentFilters = {}): Promise<{
  payments: Payment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Generate mock data
  const allPayments = generateMockPayments(200);
  
  // Apply filters
  let filteredPayments = allPayments;
  
  if (filters.state) {
    filteredPayments = filteredPayments.filter(p => p.state === filters.state);
  }
  
  if (filters.network) {
    filteredPayments = filteredPayments.filter(p => p.network === filters.network);
  }
  
  if (filters.currency) {
    filteredPayments = filteredPayments.filter(p => p.currency === filters.currency);
  }
  
  if (filters.dateFrom) {
    filteredPayments = filteredPayments.filter(p => new Date(p.createdAt) >= new Date(filters.dateFrom!));
  }
  
  if (filters.dateTo) {
    filteredPayments = filteredPayments.filter(p => new Date(p.createdAt) <= new Date(filters.dateTo!));
  }
  
  // Sort by date (newest first)
  filteredPayments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Pagination
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedPayments = filteredPayments.slice(startIndex, endIndex);
  
  const total = filteredPayments.length;
  const totalPages = Math.ceil(total / limit);
  
  return {
    payments: paginatedPayments,
    total,
    page,
    limit,
    totalPages
  };
}