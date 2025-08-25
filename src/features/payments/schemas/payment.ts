import { z } from 'zod';
import { validateAddress } from '@/lib/address';
import { validateAmount } from '@/lib/currency';

export const paymentFormSchema = z.object({
  // Basic payment info
  paymentType: z.enum(['simple', 'scheduled', 'batch', 'escrow', 'conditional', 'defi', 'nft']).default('simple'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && validateAmount(num);
    }, 'Invalid amount'),
  currency: z.enum(['EUR', 'USD', 'USDC']),
  network: z.enum(['EVM_L2', 'SUI']),
  priority: z.enum(['COST', 'TIME']),
  to: z.string().min(1, 'Recipient address is required'),
  memo: z.string().max(140, 'Memo must be 140 characters or less').optional(),
  
  // Scheduled/Recurring payments
  isScheduled: z.boolean().default(false),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringPeriod: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
  recurringEndDate: z.string().optional(),
  maxRecurrences: z.number().positive().optional(),
  
  // Batch payments
  isBatch: z.boolean().default(false),
  batchRecipients: z.array(z.object({
    address: z.string().min(1),
    amount: z.string().min(1),
    memo: z.string().optional()
  })).optional(),
  
  // Escrow
  isEscrow: z.boolean().default(false),
  escrowType: z.enum(['milestone', 'time', 'conditional']).optional(),
  escrowConditions: z.string().optional(),
  escrowReleaseDate: z.string().optional(),
  escrowArbiter: z.string().optional(),
  
  // Conditional payments (Smart contracts)
  isConditional: z.boolean().default(false),
  smartContractAddress: z.string().optional(),
  conditionType: z.enum(['oracle', 'event', 'time', 'signature']).optional(),
  conditionData: z.string().optional(),
  
  // DeFi integration
  isDeFi: z.boolean().default(false),
  defiType: z.enum(['staking', 'yield', 'swap', 'liquidity']).optional(),
  defiProtocol: z.string().optional(),
  defiParameters: z.string().optional(),
  
  // NFT/Custom tokens
  isNFT: z.boolean().default(false),
  tokenType: z.enum(['erc20', 'erc721', 'erc1155']).optional(),
  tokenAddress: z.string().optional(),
  tokenId: z.string().optional(),
  
  // QR/NFC payments
  isPhysical: z.boolean().default(false),
  paymentMethod: z.enum(['qr', 'nfc', 'pos']).optional(),
  locationData: z.string().optional(),
  
  // Spending limits
  hasLimits: z.boolean().default(false),
  dailyLimit: z.number().positive().optional(),
  monthlyLimit: z.number().positive().optional(),
  enableAlerts: z.boolean().default(false),
  alertThreshold: z.number().min(0).max(100).optional(),
}).refine((data) => {
  return validateAddress(data.to, data.network);
}, {
  message: 'Invalid address for selected network',
  path: ['to'],
});

export type PaymentFormData = z.infer<typeof paymentFormSchema>;

export const filtersSchema = z.object({
  state: z.enum(['draft', 'quoted', 'broadcasting', 'confirmed', 'failed']).optional(),
  network: z.enum(['EVM_L2', 'SUI']).optional(),
  currency: z.enum(['EUR', 'USD', 'USDC']).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});

export type FiltersData = z.infer<typeof filtersSchema>;