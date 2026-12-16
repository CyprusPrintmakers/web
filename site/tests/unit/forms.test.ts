import { afterEach, describe, expect, it, vi } from 'vitest'
import { wantsJson, validateContact, validateMembership } from '../../src/lib/forms/validate'
import type { FormInput } from '../../src/lib/forms/validate'
import { parseRecipients, submitContact, submitMembership } from '../../src/lib/forms/submit'
import type { Mail } from '../../src/lib/forms/email'

const cv = (size: number, type = 'application/pdf', name = 'cv.pdf') => ({
  name,
  type,
  size,
})

const valid: FormInput = {
  name: 'Maria Georgiou',
  email: 'maria@example.com',
  message: 'I would like to join the association.',
  consent: true,
  cv: cv(1000),
}

const greekForm: FormInput = {
  ...valid,
  name: 'Μαρία Γεωργίου',
  cv: cv(1000, 'application/pdf', 'cv.pdf'),
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('wantsJson', () => {
  it('detects a JSON-preferring accept header', () => {
    expect(wantsJson('application/json')).toBe(true)
    expect(wantsJson('text/html,application/xhtml+xml')).toBe(false)
    expect(wantsJson('')).toBe(false)
  })
})

describe('validateMembership', () => {
  it('reports required fields with localised messages', () => {
    const result = validateMembership(
      { name: '', email: 'x', consent: false },
      'en',
    )
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors).toMatchObject({
        name: 'Enter your name',
        email: 'Enter a valid email address',
        consent: 'Please accept the privacy notice',
      })
    }
  })

  it('requires the motivation and the CV', () => {
    const result = validateMembership(
      { name: 'Maria', email: 'maria@example.com', consent: true },
      'en',
      0,
    )
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors.message).toBe('Tell us why you want to join')
      expect(result.errors.cv).toBe('Attach your CV')
    }
  })

  it('rejects an oversized CV', () => {
    const result = validateMembership({ ...valid, cv: cv(5_000_000) }, 'en')
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors.cv).toMatch(/larger than 4 MB/)
    }
  })

  it('rejects an unsupported CV type in greek', () => {
    const result = validateMembership(
      { ...valid, cv: cv(1000, 'image/png') },
      'el',
    )
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors.cv).toMatch(/PDF/)
    }
  })

  it('rejects an empty CV file', () => {
    const result = validateMembership({ ...valid, cv: cv(0) }, 'en')
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors.cv).toBeTruthy()
    }
  })

  it('silently drops honeypot submissions via either field name', () => {
    expect(validateMembership({ ...valid, honeypot: 'bot' }, 'en')).toEqual({
      ok: false,
      silent: true,
    })
    expect(validateMembership({ ...valid, website: 'bot' }, 'en')).toEqual({
      ok: false,
      silent: true,
    })
  })

  it('silently drops instant submissions', () => {
    expect(validateMembership({ ...valid, renderedAt: Date.now() }, 'en')).toEqual({
      ok: false,
      silent: true,
    })
  })

  it('allows a no-JS submit without renderedAt', () => {
    const result = validateMembership({ ...valid }, 'en')
    expect(result.ok).toBe(true)
  })

  it('allows a human-paced submit', () => {
    const result = validateMembership(
      { ...valid, renderedAt: Date.now() - 10_000 },
      'en',
    )
    expect(result.ok).toBe(true)
  })
})

describe('validateContact', () => {
  it('requires name, email and message', () => {
    const result = validateContact({ name: '', email: 'x' }, 'el')
    expect(result.ok).toBe(false)
    if (!result.ok && !result.silent) {
      expect(result.errors).toMatchObject({
        name: 'Εισαγάγετε το όνομά σας',
        email: 'Εισαγάγετε μια έγκυρη διεύθυνση email',
        message: 'Εισαγάγετε μήνυμα',
      })
    }
  })

  it('accepts a valid message', () => {
    expect(
      validateContact(
        { name: 'A', email: 'a@example.com', message: 'Hello' },
        'en',
      ).ok,
    ).toBe(true)
  })
})

describe('submitMembership', () => {
  it('sends the committee mail first, then the localised applicant confirmation', async () => {
    const sent: Mail[] = []
    const result = await submitMembership({
      send: async mail => {
        sent.push(mail)
      },
      now: Date.now(),
      input: greekForm,
      lang: 'el',
    })

    expect(result.ok).toBe(true)
    expect(sent).toHaveLength(2)
    expect(sent[0].subject).toContain('[EL]')
    expect(sent[1].subject).toContain('Η αίτησή σας')
    expect(sent[0].attachments?.[0].filename).toBe('cv.pdf')
    expect(sent[1].attachments).toBeUndefined()
  })

  it('still succeeds when the applicant confirmation fails', async () => {
    let calls = 0
    const result = await submitMembership({
      send: async () => {
        calls += 1
        if (calls > 1) throw new Error('Resend: testing sender restrictions')
      },
      now: Date.now(),
      input: greekForm,
      lang: 'el',
    })

    expect(result.ok).toBe(true)
    expect(calls).toBe(2)
  })

  it('sends the committee mail to every configured membership recipient', async () => {
    const sent: Mail[] = []
    const result = await submitMembership({
      send: async mail => {
        sent.push(mail)
      },
      now: Date.now(),
      input: valid,
      lang: 'en',
      to: 'efklides@gmail.com, panayiotis_an@hotmail.com',
    })

    expect(result.ok).toBe(true)
    expect(sent[0].to).toEqual(['efklides@gmail.com', 'panayiotis_an@hotmail.com'])
    expect(sent[1].to).toBe('maria@example.com')
  })

  it('reads multiple membership recipients from the environment', async () => {
    vi.stubEnv('MEMBERSHIP_TO_EMAIL', 'one@example.com; two@example.com')
    const sent: Mail[] = []
    const result = await submitMembership({
      send: async mail => {
        sent.push(mail)
      },
      now: Date.now(),
      input: valid,
      lang: 'en',
    })

    expect(result.ok).toBe(true)
    expect(sent[0].to).toEqual(['one@example.com', 'two@example.com'])
  })

  it('propagates a committee delivery failure', async () => {
    await expect(
      submitMembership({
        send: async () => {
          throw new Error('Resend: down')
        },
        now: Date.now(),
        input: greekForm,
        lang: 'el',
      }),
    ).rejects.toThrow('Resend: down')
  })

  it('never sends when validation fails', async () => {
    const sent: Mail[] = []
    const result = await submitMembership({
      send: async mail => {
        sent.push(mail)
      },
      now: Date.now(),
      input: { name: '', email: 'x', consent: false },
      lang: 'en',
    })

    expect(result.ok).toBe(false)
    expect(sent).toHaveLength(0)
  })
})

describe('contact recipients', () => {
  it('sends contact mail to every configured recipient', async () => {
    vi.stubEnv('CONTACT_TO_EMAIL', 'efklides@gmail.com,panayiotis_an@hotmail.com')
    const sent: Mail[] = []
    const result = await submitContact({
      send: async mail => {
        sent.push(mail)
      },
      now: Date.now(),
      input: {
        name: 'Maria',
        email: 'maria@example.com',
        message: 'Hello',
        consent: false,
      },
      lang: 'en',
    })

    expect(result.ok).toBe(true)
    expect(sent[0].to).toEqual(['efklides@gmail.com', 'panayiotis_an@hotmail.com'])
    expect(sent[1].to).toBe('maria@example.com')
  })

  it('parses comma and semicolon separated recipient lists', () => {
    expect(parseRecipients(' a@example.com , b@example.com ; ')).toEqual([
      'a@example.com',
      'b@example.com',
    ])
    expect(parseRecipients(undefined)).toEqual([])
  })
})
