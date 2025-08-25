import { nanoid } from 'nanoid';
import { Payment, PaymentState, Currency, Network, Priority } from '@/types/payment';

export const mockPayments: Payment[] = [
  {
    id: 'pay_1',
    quoteId: 'quote_1',
    to: '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87',
    memo: 'Invoice payment #12345',
    state: 'confirmed',
    txHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    currency: 'EUR',
    amount: 1500.50,
    network: 'EVM_L2',
    fee: 2.50,
    total: 1503.00,
    route: 'EVM L2 → Bank',
    priority: 'COST',
    updatedAt: new Date(Date.now() - 86340000).toISOString(),
  },
  {
    id: 'pay_2',
    quoteId: 'quote_2',
    to: '0x1234567890abcdef1234567890abcdef12345678',
    state: 'failed',
    txHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    currency: 'USDC',
    amount: 2500.000000,
    network: 'SUI',
    fee: 5.000000,
    total: 2505.000000,
    route: 'Sui → Bank',
    priority: 'TIME',
    updatedAt: new Date(Date.now() - 172740000).toISOString(),
  },
  {
    id: 'pay_3',
    quoteId: 'quote_3',
    to: '0x987654321098765432109876543210987654321',
    memo: 'Supplier payment',
    state: 'broadcasting',
    txHash: '0x9876543210abcdef9876543210abcdef9876543210abcdef9876543210abcdef',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    currency: 'USD',
    amount: 750.25,
    network: 'EVM_L2',
    fee: 1.75,
    total: 752.00,
    route: 'EVM L2 → Bank',
    priority: 'COST',
    updatedAt: new Date(Date.now() - 3540000).toISOString(),
  },
];

// In-memory storage for new payments
export const paymentStorage = new Map<string, Payment>();

// Initialize with mock data
mockPayments.forEach(payment => {
  paymentStorage.set(payment.id, payment);
});

export function generateMockQuote(
  amount: number,
  currency: Currency,
  network: Network,
  priority: Priority
) {
  const baseFee = amount * 0.001; // 0.1% base fee
  const networkFee = network === 'EVM_L2' ? 0.5 : 1.0;
  const priorityMultiplier = priority === 'TIME' ? 1.5 : 1.0;
  
  const fee = (baseFee + networkFee) * priorityMultiplier;
  const total = amount + fee;
  
  const baseETA = network === 'EVM_L2' ? 300 : 180; // 5min vs 3min
  const etaSec = priority === 'COST' ? baseETA * 2 : baseETA;
  
  const route = network === 'EVM_L2' ? 'EVM L2 → Bank' : 'Sui → Bank';
  
  return {
    id: nanoid(),
    amount,
    currency,
    network,
    priority,
    fee: Math.round(fee * 100) / 100,
    total: Math.round(total * 100) / 100,
    etaSec,
    route,
    expiresAt: Date.now() + 30000, // 30 seconds
  };
}

export function createMockPayment(quoteId: string, to: string, memo?: string) {
  const payment: Payment = {
    id: nanoid(),
    quoteId,
    to,
    memo,
    state: 'broadcasting',
    txHash: `0x${nanoid(64)}`,
    createdAt: new Date().toISOString(),
    currency: 'EUR', // Will be updated with actual quote data
    amount: 0,
    network: 'EVM_L2',
    fee: 0,
    total: 0,
    route: '',
    priority: 'COST',
    updatedAt: new Date().toISOString(),
  };
  
  paymentStorage.set(payment.id, payment);
  return payment;
}

const stateProgression: PaymentState[] = ['broadcasting', 'confirmed'];
const failureStates: PaymentState[] = ['broadcasting', 'failed'];

export function advancePaymentState(paymentId: string): Payment | null {
  const payment = paymentStorage.get(paymentId);
  if (!payment || payment.state === 'confirmed' || payment.state === 'failed') {
    return payment || null;
  }
  
  // 90% success rate
  const willSucceed = Math.random() > 0.1;
  const progression = willSucceed ? stateProgression : failureStates;
  
  const currentIndex = progression.indexOf(payment.state);
  if (currentIndex < progression.length - 1) {
    payment.state = progression[currentIndex + 1];
    payment.updatedAt = new Date().toISOString();
    paymentStorage.set(paymentId, payment);
  }
  
  return payment;
}