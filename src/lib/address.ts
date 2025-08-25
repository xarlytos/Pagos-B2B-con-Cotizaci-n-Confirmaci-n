import { Network } from '@/types/payment';

export const ADDRESS_PATTERNS: Record<Network, RegExp> = {
  EVM_L2: /^0x[a-fA-F0-9]{40}$/,
  SUI: /^0x[a-fA-F0-9]{32,64}$/,
};

export function validateAddress(address: string, network: Network): boolean {
  const pattern = ADDRESS_PATTERNS[network];
  return pattern.test(address);
}

export function getAddressExample(network: Network): string {
  switch (network) {
    case 'EVM_L2':
      return '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87';
    case 'SUI':
      return '0x1234567890abcdef1234567890abcdef12345678';
    default:
      return '';
  }
}