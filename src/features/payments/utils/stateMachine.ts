import { PaymentState } from '@/types/payment';

export const PAYMENT_STATES: PaymentState[] = [
  'draft',
  'quoted',
  'broadcasting',
  'confirmed',
  'failed',
];

export function getStateIndex(state: PaymentState): number {
  return PAYMENT_STATES.indexOf(state);
}

export function isStateAfter(current: PaymentState, target: PaymentState): boolean {
  return getStateIndex(current) > getStateIndex(target);
}

export function isStateBefore(current: PaymentState, target: PaymentState): boolean {
  return getStateIndex(current) < getStateIndex(target);
}

export function isFinalState(state: PaymentState): boolean {
  return state === 'confirmed' || state === 'failed';
}

export function getNextState(current: PaymentState): PaymentState | null {
  const currentIndex = getStateIndex(current);
  if (currentIndex === -1 || currentIndex >= PAYMENT_STATES.length - 1) {
    return null;
  }
  return PAYMENT_STATES[currentIndex + 1];
}

export function getStateProgress(state: PaymentState): number {
  const index = getStateIndex(state);
  if (index === -1) return 0;
  
  // Calculate progress as percentage
  return Math.round((index / (PAYMENT_STATES.length - 1)) * 100);
}