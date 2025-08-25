import { test, expect } from '@playwright/test';

test.describe('Payment Flow', () => {
  test('should complete full payment flow', async ({ page }) => {
    await page.goto('/payments/new');

    // Fill payment form
    await page.fill('input[placeholder="0.00"]', '100');
    await page.selectOption('select', 'EUR');
    await page.fill('input[placeholder*="0x"]', '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87');
    await page.fill('textarea', 'Test payment');

    // Get quote
    await page.click('button:has-text("Get Quote")');
    
    // Wait for quote to load
    await expect(page.locator('text=Quote Details')).toBeVisible();
    await expect(page.locator('text=Expires in')).toBeVisible();

    // Confirm payment
    await page.click('button:has-text("Confirm Payment")');
    
    // Accept terms in modal
    await page.check('input[type="checkbox"]');
    await page.click('button:has-text("Confirm")');

    // Should redirect to tracking page
    await expect(page).toHaveURL(/\/payments\/.*\/track/);
    await expect(page.locator('text=Payment Timeline')).toBeVisible();
  });

  test('should handle quote expiration', async ({ page }) => {
    await page.goto('/payments/new');

    // Fill form
    await page.fill('input[placeholder="0.00"]', '50');
    await page.fill('input[placeholder*="0x"]', '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87');

    // Get quote
    await page.click('button:has-text("Get Quote")');
    await expect(page.locator('text=Quote Details')).toBeVisible();

    // Wait for quote to expire (30+ seconds)
    await page.waitForTimeout(31000);
    
    // Quote should be expired
    await expect(page.locator('text=Quote expired')).toBeVisible();
    
    // Confirm button should be disabled
    const confirmButton = page.locator('button:has-text("Confirm Payment")');
    await expect(confirmButton).toBeDisabled();
  });
});

test.describe('Payment History', () => {
  test('should filter and export payments', async ({ page }) => {
    await page.goto('/payments/history');

    // Wait for payments to load
    await expect(page.locator('text=Payment History')).toBeVisible();

    // Apply filters
    await page.selectOption('select:near(text="State")', 'confirmed');
    await page.selectOption('select:near(text="Network")', 'EVM_L2');

    // Should show filtered results
    await expect(page.locator('text=Confirmed')).toBeVisible();

    // Test export
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Export CSV")');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/payments-.*\.csv/);
  });

  test('should navigate to receipt and print', async ({ page }) => {
    await page.goto('/payments/history');

    // Click on first receipt link
    await page.click('a:has-text("View Receipt"):first');

    // Should be on receipt page
    await expect(page).toHaveURL(/\/payments\/.*\/receipt/);
    await expect(page.locator('text=Payment Receipt')).toBeVisible();

    // Test print functionality
    let printTriggered = false;
    await page.exposeFunction('mockPrint', () => {
      printTriggered = true;
    });
    
    await page.addInitScript(() => {
      window.print = () => window.mockPrint();
    });

    await page.click('button:has-text("Print Receipt")');
    expect(printTriggered).toBe(true);
  });
});