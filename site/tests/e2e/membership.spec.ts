import { expect, test } from '@playwright/test'

test.describe('membership', () => {
  test('is the application page, not the tier table', async ({ page }) => {
    await page.goto('/membership')

    await expect(page.locator('[data-tier]')).toHaveCount(0)
    await expect(page.getByText('Choose the tier')).toHaveCount(0)
    await expect(page.getByRole('link', { name: /become a member/i })).toHaveAttribute(
      'href',
      '/members',
    )
    await expect(page.locator('form[action="/api/membership"]')).toHaveCount(1)
  })

  test('greek application page has translated labels', async ({ page }) => {
    await page.goto('/el/membership')

    await expect(page.locator('html')).toHaveAttribute('lang', 'el')
    await expect(page.getByRole('link', { name: /γίνετε μέλος/i })).toBeVisible()
    await expect(page.getByLabel(/ονοματεπώνυμο/i)).toBeVisible()
  })

  test('hosts the privacy note section and the application form', async ({ page }) => {
    await page.goto('/membership')

    await expect(page.locator('#privacy')).toBeVisible()
    await expect(page.locator('form[action="/api/membership"]')).toHaveCount(1)
  })
})

test.describe('membership details and donation', () => {
  test('shows the annual fee, bank details and one-off donation', async ({ page }) => {
    await page.goto('/membership')

    await expect(page.locator('.membership__fee strong')).toHaveText('€60')
    const bank = page.locator('.membership__bank')
    await expect(bank.getByRole('heading', { name: 'Bank transfer details' })).toBeVisible()
    await expect(bank.getByText('KYPRIOI XARAKTES')).toBeVisible()
    await expect(bank.getByText('Eurobank Limited')).toBeVisible()
    await expect(bank.getByText('CY24 0050 0181 0001 8101 9117 7301')).toBeVisible()
    await expect(bank.getByText('HEBACY2N')).toBeVisible()
    await expect(bank.getByText('EUR', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Support us' })).toBeVisible()
    await expect(page.getByRole('link', { name: /email us about a donation/i })).toHaveAttribute(
      'href',
      /^mailto:/,
    )
  })

  test('greek membership details are translated', async ({ page }) => {
    await page.goto('/el/membership')

    await expect(page.locator('.membership__fee strong')).toHaveText('€60')
    const bank = page.locator('.membership__bank')
    await expect(bank.getByRole('heading', { name: 'Στοιχεία τραπεζικής μεταφοράς' })).toBeVisible()
    await expect(bank.getByText('Όνομα λογαριασμού')).toBeVisible()
    await expect(bank.getByText('CY24 0050 0181 0001 8101 9117 7301')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Υποστηρίξτε μας' })).toBeVisible()
  })

  test('the old support URL redirects to membership', async ({ page }) => {
    await page.goto('/support')
    await expect(page).toHaveURL(/\/membership$/)
  })
})
