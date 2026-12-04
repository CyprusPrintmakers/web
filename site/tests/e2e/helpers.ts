import { expect, type Page } from '@playwright/test'

export async function enterHome(page: Page): Promise<void> {
  const intro = page.locator('[data-home-intro]')
  if ((await intro.count()) === 0 || !(await intro.isVisible())) return
  await expect(intro).toBeHidden({ timeout: 12000 })
}

/** Opens the mobile menu when the hamburger is visible. Desktop shows the nav already. */
export async function openHomeMenu(page: Page): Promise<void> {
  const toggle = page.locator('[data-menu-toggle]')
  if ((await toggle.count()) === 0) return
  if (!(await toggle.isVisible())) return
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click()
}
