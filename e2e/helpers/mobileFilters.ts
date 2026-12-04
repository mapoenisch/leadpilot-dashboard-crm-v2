import { expect, type Page } from '@playwright/test';

/** Wählt den globalen Zeitraum über die Kopfleiste oder auf Smartphones über das Filter-Sheet. */
export async function selectGlobalTimeframe(page: Page, value: string): Promise<void> {
  const mobileFiltersBtn = page.getByTestId('mobile-filters-button');
  const isMobileSheet = await mobileFiltersBtn.isVisible();
  if (isMobileSheet) {
    await mobileFiltersBtn.click();
    await expect(page.getByTestId('mobile-filters-sheet')).toBeVisible();
  }
  const select = isMobileSheet
    ? page.getByTestId('mobile-filters-sheet').getByTestId('global-timeframe-select')
    : page.getByTestId('global-timeframe-select');
  await select.selectOption(value);
  if (isMobileSheet) {
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('mobile-filters-sheet')).not.toBeVisible();
  }
}
