import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { confirmPayment, getPayment, getPaymentStatus } from '../services/paymentsMock';

export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: confirmPayment,
    onSuccess: (payment) => {
      // Invalidate and refetch payment queries
      queryClient.invalidateQueries({ queryKey: ['payment', payment.id] });
      queryClient.invalidateQueries({ queryKey: ['paymentStatus', payment.id] });
      queryClient.invalidateQueries({ queryKey: ['paymentHistory'] });
    },
  });
}

export function usePayment(id: string) {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: () => getPayment(id),
    enabled: !!id,
  });
}

export function usePaymentStatus(id: string, enabled = true) {
  return useQuery({
    queryKey: ['paymentStatus', id],
    queryFn: () => getPaymentStatus(id),
    enabled: enabled && !!id,
    refetchInterval: (data) => {
      // Stop polling if payment is in final state
      if (data?.state === 'confirmed' || data?.state === 'failed') {
        return false;
      }
      return 3000; // Poll every 3 seconds
    },
    refetchIntervalInBackground: false,
  });
}