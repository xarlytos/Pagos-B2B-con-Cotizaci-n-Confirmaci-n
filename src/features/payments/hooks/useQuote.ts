import { useQuery } from '@tanstack/react-query';
import { useRef, useEffect } from 'react';
import { getQuote } from '../services/paymentsMock';
import { Currency, Network, Priority } from '@/types/payment';

interface UseQuoteParams {
  amount: number;
  currency: Currency;
  network: Network;
  priority: Priority;
  enabled?: boolean;
}

export function useQuote({ amount, currency, network, priority, enabled = true }: UseQuoteParams) {
  const abortControllerRef = useRef<AbortController | null>(null);

  const query = useQuery({
    queryKey: ['quote', amount, currency, network, priority],
    queryFn: async () => {
      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      try {
        const quote = await getQuote({
          amount,
          currency,
          network,
          priority,
        });
        return quote;
      } catch (error) {
        if (abortControllerRef.current?.signal.aborted) {
          throw new Error('Request cancelled');
        }
        throw error;
      }
    },
    enabled: enabled && amount > 0,
    staleTime: 0, // Always refetch
    retry: (failureCount, error) => {
      // Retry up to 3 times, but not for cancelled requests
      if (error.message === 'Request cancelled') {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return query;
}