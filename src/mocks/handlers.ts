import { http, HttpResponse } from 'msw';
import { generateMockQuote, createMockPayment, advancePaymentState, paymentStorage, mockPayments } from './data';
import { PaymentFilters, TimelineStep } from '@/types/payment';

const delay = () => new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 200));

export const handlers = [
  // Get quote
  http.post('/api/payments/quote', async ({ request }) => {
    await delay();
    
    // 5% failure rate
    if (Math.random() < 0.05) {
      return HttpResponse.json(
        { error: 'Service temporarily unavailable' },
        { status: 503 }
      );
    }
    
    const body = await request.json() as any;
    const { amount, currency, network, priority } = body;
    
    const quote = generateMockQuote(amount, currency, network, priority);
    
    return HttpResponse.json(quote);
  }),

  // Confirm payment
  http.post('/api/payments/confirm', async ({ request }) => {
    await delay();
    
    // 5% failure rate
    if (Math.random() < 0.05) {
      return HttpResponse.json(
        { error: 'Payment confirmation failed' },
        { status: 400 }
      );
    }
    
    const body = await request.json() as any;
    const { quoteId, to, memo } = body;
    
    const payment = createMockPayment(quoteId, to, memo);
    
    return HttpResponse.json(payment);
  }),

  // Get payment history - DEBE IR ANTES que /api/payments/:id
  http.get('/api/payments/history', async ({ request }) => {
    await delay();
    
    console.log('History request received:', request.url); // Debug log
    
    const url = new URL(request.url);
    const filters: PaymentFilters = {
      state: url.searchParams.get('state') as any,
      network: url.searchParams.get('network') as any,
      currency: url.searchParams.get('currency') as any,
      dateFrom: url.searchParams.get('dateFrom') || undefined,
      dateTo: url.searchParams.get('dateTo') || undefined,
      page: parseInt(url.searchParams.get('page') || '1'),
      limit: parseInt(url.searchParams.get('limit') || '10'),
    };
    
    // Get all payments (mock + created)
    const allPayments = [
      ...Array.from(paymentStorage.values()),
      ...mockPayments.filter(p => !paymentStorage.has(p.id)),
    ];
    
    // Apply filters
    let filteredPayments = allPayments.filter(payment => {
      if (filters.state && payment.state !== filters.state) return false;
      if (filters.network && payment.network !== filters.network) return false;
      if (filters.currency && payment.currency !== filters.currency) return false;
      
      if (filters.dateFrom) {
        const paymentDate = new Date(payment.createdAt);
        const fromDate = new Date(filters.dateFrom);
        if (paymentDate < fromDate) return false;
      }
      
      if (filters.dateTo) {
        const paymentDate = new Date(payment.createdAt);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (paymentDate > toDate) return false;
      }
      
      return true;
    });
    
    // Sort by creation date (newest first)
    filteredPayments.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // Paginate
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedPayments = filteredPayments.slice(startIndex, endIndex);
    
    console.log('Returning history data:', { // Debug log
      payments: paginatedPayments.length,
      total: filteredPayments.length
    });
    
    return HttpResponse.json({
      payments: paginatedPayments,
      total: filteredPayments.length,
      page,
      limit,
      totalPages: Math.ceil(filteredPayments.length / limit),
    });
  }),

  // Get payment details - DESPUÉS del history
  http.get('/api/payments/:id', async ({ params }) => {
    await delay();
    
    const { id } = params;
    const payment = paymentStorage.get(id as string);
    
    if (!payment) {
      return HttpResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json(payment);
  }),

  // Get payment status with timeline
  http.get('/api/payments/:id/status', async ({ params }) => {
    await delay();
    
    const { id } = params;
    let payment = paymentStorage.get(id as string);
    
    if (!payment) {
      return HttpResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }
    
    // Advance state if still in progress
    if (payment.state === 'broadcasting') {
      payment = advancePaymentState(id as string) || payment;
    }
    
    // Generate timeline
    const timeline: TimelineStep[] = [
      {
        state: 'broadcasting',
        timestamp: payment.createdAt,
        description: 'Payment initiated and broadcasting to network',
      },
    ];
    
    if (payment.state === 'confirmed') {
      timeline.push({
        state: 'confirmed',
        timestamp: payment.updatedAt || payment.createdAt,
        description: 'Payment confirmed on blockchain',
      });
    } else if (payment.state === 'failed') {
      timeline.push({
        state: 'failed',
        timestamp: payment.updatedAt || payment.createdAt,
        description: 'Payment failed - insufficient funds or network error',
      });
    }
    
    return HttpResponse.json({
      id: payment.id,
      state: payment.state,
      txHash: payment.txHash,
      timeline,
      updatedAt: payment.updatedAt || payment.createdAt,
    });
  }),
];