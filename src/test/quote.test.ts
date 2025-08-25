import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isExpired, getSecondsUntilExpiry } from '@/lib/time';
import { validateAddress } from '@/lib/address';
import { sanitizeAmount, validateAmount } from '@/lib/currency';

describe('Quote expiration logic', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('should detect expired quotes', () => {
    const now = Date.now();
    const expiredTime = now - 1000; // 1 second ago
    const futureTime = now + 30000; // 30 seconds from now

    expect(isExpired(expiredTime)).toBe(true);
    expect(isExpired(futureTime)).toBe(false);
  });

  it('should calculate seconds until expiry correctly', () => {
    const now = Date.now();
    vi.setSystemTime(now);
    
    const futureTime = now + 30000; // 30 seconds from now
    const seconds = getSecondsUntilExpiry(futureTime);
    
    expect(seconds).toBe(30);
  });

  it('should return 0 for expired quotes', () => {
    const now = Date.now();
    vi.setSystemTime(now);
    
    const pastTime = now - 5000; // 5 seconds ago
    const seconds = getSecondsUntilExpiry(pastTime);
    
    expect(seconds).toBe(0);
  });
});

describe('Address validation', () => {
  it('should validate EVM addresses correctly', () => {
    const validEVM = '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87';
    const invalidEVM = '0x742d35Cc6634C0532925a3b8D4C9db96590c6C8';
    
    expect(validateAddress(validEVM, 'EVM_L2')).toBe(true);
    expect(validateAddress(invalidEVM, 'EVM_L2')).toBe(false);
  });

  it('should validate SUI addresses correctly', () => {
    const validSUI = '0x1234567890abcdef1234567890abcdef12345678';
    const invalidSUI = '0x123';
    
    expect(validateAddress(validSUI, 'SUI')).toBe(true);
    expect(validateAddress(invalidSUI, 'SUI')).toBe(false);
  });
});

describe('Currency handling', () => {
  it('should sanitize amounts correctly', () => {
    expect(sanitizeAmount('123.456789', 'EUR')).toBe('123.45');
    expect(sanitizeAmount('123.456789', 'USDC')).toBe('123.456789');
    expect(sanitizeAmount('123.4567890123', 'USDC')).toBe('123.456789');
  });

  it('should validate amounts correctly', () => {
    expect(validateAmount(100)).toBe(true);
    expect(validateAmount(0)).toBe(false);
    expect(validateAmount(-10)).toBe(false);
    expect(validateAmount(2000000)).toBe(false);
  });
});