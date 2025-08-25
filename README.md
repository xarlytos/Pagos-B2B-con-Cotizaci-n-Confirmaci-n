# B2B Payments App with Quote & Confirmation

A complete React TypeScript application for B2B payment processing with real-time quotes, confirmation flow, and payment tracking.

## Features

- **Real-time Quotes**: Get instant payment quotes with fees, ETA, and routing information
- **Quote Expiration**: 30-second quote validity with live countdown
- **Payment Confirmation**: Secure confirmation flow with terms acceptance
- **Live Tracking**: Real-time payment status updates with timeline
- **Payment History**: Filterable history with CSV export
- **Printable Receipts**: Professional receipts with all transaction details
- **Multi-language**: English and Spanish support
- **Dark Mode**: Full dark mode support
- **Responsive Design**: Works on all device sizes

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Routing**: React Router DOM
- **Forms**: React Hook Form + Zod validation
- **Styling**: Tailwind CSS with dark mode
- **State Management**: TanStack Query for server state
- **Mocking**: MSW (Mock Service Worker)
- **Testing**: Vitest + Testing Library + Playwright
- **Internationalization**: react-i18next

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e
```

### Building

```bash
npm run build
```

## How It Works

### Mock Service Worker (MSW)

The app uses MSW to simulate a real backend API. The mock handlers are automatically started in development and provide:

- Quote generation with realistic fees and ETAs
- Payment confirmation and tracking
- Payment history with filtering
- Simulated network delays and occasional failures

To disable MSW, comment out the worker initialization in `src/app/App.tsx`.

### Payment Flow

1. **Create Payment**: Fill out the payment form with amount, currency, network, recipient address, and optional memo
2. **Get Quote**: Request a quote that includes fees, total amount, ETA, and routing information
3. **Quote Expiration**: Quotes expire after 30 seconds with a live countdown
4. **Confirm Payment**: Review details and accept terms to confirm the payment
5. **Track Payment**: Monitor payment progress through different states (broadcasting → confirmed/failed)
6. **View Receipt**: Access printable receipts with all transaction details

### Supported Networks

- **EVM Layer 2**: Ethereum Layer 2 networks
- **Sui Network**: Sui blockchain network

### Supported Currencies

- **EUR**: Euro (2 decimal places)
- **USD**: US Dollar (2 decimal places)  
- **USDC**: USD Coin (6 decimal places)

## Key Features

### Quote System

- Real-time quote generation based on amount, currency, network, and priority
- 30-second expiration with live countdown
- Automatic invalidation when form parameters change
- Fee calculation based on priority (COST vs TIME optimized)

### Payment States

- **Draft**: Initial form state
- **Quoted**: Quote received and valid
- **Broadcasting**: Payment submitted to network
- **Confirmed**: Payment successfully processed
- **Failed**: Payment failed (10% simulation rate)

### Accessibility

- Full keyboard navigation support
- Screen reader compatible
- ARIA labels and live regions
- High contrast support
- Focus management

### Keyboard Shortcuts

- `Ctrl + Enter`: Confirm payment (when quote is valid)

## Project Structure

```
src/
├── app/                    # App configuration and providers
├── components/             # Reusable UI components
├── features/payments/      # Payment-specific features
│   ├── components/         # Payment components
│   ├── hooks/             # Payment hooks
│   ├── pages/             # Payment pages
│   ├── schemas/           # Zod validation schemas
│   └── services/          # API services
├── lib/                   # Utility functions
├── locales/               # Internationalization files
├── mocks/                 # MSW mock handlers
└── types/                 # TypeScript type definitions
```

## Testing Strategy

### Unit Tests (Vitest)

- Quote expiration logic
- Address validation by network
- Currency formatting and validation
- State machine transitions

### E2E Tests (Playwright)

- Complete payment flow from form to confirmation
- Quote expiration handling
- Payment history filtering and export
- Receipt generation and printing

## Configuration

### Environment Variables

No environment variables are required for development. The app uses MSW for mocking all API calls.

### Customization

- **Currencies**: Add new currencies in `src/lib/currency.ts`
- **Networks**: Add new networks in `src/lib/address.ts`
- **Languages**: Add new translations in `src/locales/`
- **Mock Data**: Modify mock responses in `src/mocks/`

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance

- Code splitting by route
- Optimized bundle size
- Efficient re-renders with React Query
- Lazy loading of non-critical components

## Security

- Input validation with Zod schemas
- XSS protection through React's built-in escaping
- Address validation by network type
- Amount limits and sanitization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

MIT License - see LICENSE file for details