import { expect, type Locator, type Page } from '@playwright/test';

/** Führt eine Aktion auf den Kopfleisten-Filtern aus (auf Smartphones im mobilen Filter-Sheet). */
export async function withMobileFilterSheet<T>(
  page: Page,
  fn: (scope: Page | Locator) => Promise<T>,
): Promise<T> {
  const mobileFiltersBtn = page.getByTestId('mobile-filters-button');
  const isMobileSheet = await mobileFiltersBtn.isVisible();
  if (isMobileSheet) {
    await mobileFiltersBtn.click();
    await expect(page.getByTestId('mobile-filters-sheet')).toBeVisible();
  }
  const scope: Page | Locator = isMobileSheet ? page.getByTestId('mobile-filters-sheet') : page;
  try {
    return await fn(scope);
  } finally {
    if (isMobileSheet) {
      const sheet = page.getByTestId('mobile-filters-sheet');
      if (await sheet.isVisible()) {
        await page.keyboard.press('Escape');
        await expect(sheet).not.toBeVisible();
      }
    }
  }
}

/** Wählt den globalen Zeitraum über die Kopfleiste oder auf Smartphones über das Filter-Sheet. */
export async function selectGlobalTimeframe(page: Page, value: string): Promise<void> {
  await withMobileFilterSheet(page, async (scope) => {
    await scope.getByTestId('global-timeframe-select').selectOption(value);
  });
}
