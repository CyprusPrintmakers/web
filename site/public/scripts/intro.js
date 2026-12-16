(() => {
  const root = document.querySelector('[data-home-intro]')
  const html = document.documentElement
  if (window.__cpIntroTimeout) clearTimeout(window.__cpIntroTimeout)
  if (!root || html.dataset.intro !== 'pending' || root.dataset.introRan) return

  const [stage, lead, tail, body] = [
    '.intro__stage',
    '.hero-brand__lead', '.hero-brand__tail', '[data-hero-intro-body]',
  ].map(selector => root.querySelector(selector))
  const skipButton = root.querySelector('[data-intro-skip]')
  const hero = document.querySelector('[data-hero-lockup]')
  const main = document.querySelector('main#main')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const isEl = element => element instanceof HTMLElement

  let effects = [], started = false, skipping = false, cleaned = false
  let focusTimer
  let startTimer
  let userSkipped = false

  const focus = () => {
    try {
      if (!isEl(main)) return
      main.focus({ preventScroll: true })
    } catch {}
  }

  const done = () => {
    if (cleaned) return
    cleaned = true
    clearTimeout(watchdog)
    clearTimeout(focusTimer)
    clearTimeout(startTimer)
    reduce.removeEventListener('change', onReduce)
    document.removeEventListener('keydown', onKey)
    window.removeEventListener('resize', onResize)
    layout?.disconnect()
    for (const animation of effects) {
      try {
        animation.cancel()
      } catch {}
    }
    delete html.dataset.intro
    root.remove()
    if (userSkipped) focus()
    try {
      window.dispatchEvent(new CustomEvent('cp:intro-done'))
    } catch {}
  }

  const play = (element, frames, options) => {
    const animation = element.animate(frames, { ...options, fill: 'both' })
    effects.push(animation)
    return animation
  }

  const onReduce = event => {
    if (!event.matches) return
    done()
    focusTimer = setTimeout(focus, 100)
  }
  const onKey = event => { if (event.key === 'Escape') skip() }
  const onResize = () => { if (!started && !cleaned) centre() }
  let watchdog
  let layout
  reduce.addEventListener('change', onReduce)

  const reveal = () => {
    if (cleaned) return
    try {
      html.dataset.intro = 'revealing'
      root.style.pointerEvents = 'none'

      const chrome = [
        document.querySelector('.header'),
        document.querySelector('.home-cover__links'),
        document.querySelector('.page footer'),
      ].filter(isEl)

      const fade = play(root, [{ opacity: 1 }, { opacity: 0 }], {
        duration: 500, easing: 'ease-out',
      })
      const chromeFade = Promise.all(
        chrome.map(element =>
          play(element, [{ opacity: 0 }, { opacity: 1 }], {
            duration: 500, delay: 80, easing: 'ease-out',
          }).finished,
        ),
      )

      Promise.all([fade.finished, chromeFade]).then(done, done)
    } catch { done() }
  }

  const anchorY = () =>
    innerWidth < 1200 && innerHeight >= 640 ? innerHeight * 0.32 : innerHeight / 2

  const centredLeft = desired => {
    const width = stage.offsetWidth
    const margin = 16
    const maxLeft = Math.max(margin, innerWidth - width - margin)
    return Math.min(Math.max(desired, margin), maxLeft)
  }

  const centre = () => {
    if (!isEl(stage)) return
    const mark = stage.querySelector('.hero-brand__mark')
    if (!isEl(mark)) return
    stage.style.transform = 'none'
    stage.style.left = `${centredLeft(innerWidth / 2 - mark.offsetLeft - mark.offsetWidth / 2)}px`
    // The cover itself is always centred; only the moving stage uses the
    // short-screen anchor so it can hand off to the home hero.
    stage.style.top = `${anchorY() - mark.offsetTop - mark.offsetHeight / 2}px`
  }

  const skip = () => {
    if (cleaned) return
    userSkipped = true
    if (!started) return done()
    if (skipping) return
    skipping = true
    try {
      for (const animation of effects) animation.finish()
      reveal()
    } catch { done() }
  }

  const start = async () => {
    if (started || cleaned) return
    started = true
    watchdog = setTimeout(done, 12000)
    try {
      if (![stage, lead, tail, hero].every(isEl)) return done()
      html.dataset.intro = 'moving'
      stage.style.cssText += ';position:fixed;left:0;top:0;transform:none'
      const heroRect = hero.getBoundingClientRect()
      if (!heroRect.width || !heroRect.height) return done()
      stage.style.width = `${heroRect.width}px`

      const stageRect = stage.getBoundingClientRect()
      const mark = stage.querySelector('.hero-brand__mark')
      if (!stageRect.width || !isEl(mark)) return done()
      const startLeft = centredLeft(innerWidth / 2 - mark.offsetLeft - mark.offsetWidth / 2)
      const startTop = anchorY() - mark.offsetTop - mark.offsetHeight / 2
      stage.style.left = `${startLeft}px`
      stage.style.top = `${startTop}px`

      if (isEl(body)) {
        const gutter = 24
        const tailRect = tail.getBoundingClientRect()
        body.style.left = `${innerWidth < 1200 ? gutter : tailRect.left}px`
        body.style.top = `${innerWidth < 900 ? startTop + stage.offsetHeight + 16 : tailRect.bottom + 24}px`
        body.style.width = 'max-content'
        body.style.maxWidth = `${innerWidth - (innerWidth < 1200 ? gutter * 2 : tailRect.left + gutter)}px`
      }

      const easing = getComputedStyle(html).getPropertyValue('--ease-out-expo').trim() || 'ease-out'
      for (const [index, line] of [lead, tail].entries()) play(line,
        [{ opacity: 0, transform: `translateX(${index ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 500, easing },
      )

      const hasBody = isEl(body) && body.textContent.trim().length > 0
      let paragraph
      if (hasBody) {
        // Keep the effect timeline linear so the offsets below are real
        // milliseconds; ease the individual segments instead. The hero text
        // runs at 2× the original 3.9s pacing (in 1.5s, hold 4.6s, wipe out
        // 0.9s) before the home page is revealed.
        const duration = 7800
        paragraph = play(body,
          [
            { opacity: 0, clipPath: 'inset(0 0 100% 0)', offset: 0 },
            { opacity: 0, clipPath: 'inset(0 0 100% 0)', offset: 500 / duration, easing: 'ease-out' },
            { opacity: 1, clipPath: 'inset(0)', offset: 2000 / duration },
            { opacity: 1, clipPath: 'inset(0)', offset: 6600 / duration, easing: 'ease-out' },
            { opacity: 1, clipPath: 'inset(100% 0 0 0)', offset: 7500 / duration, easing: 'ease-out' },
            { opacity: 0, clipPath: 'inset(100% 0 0 0)', offset: 1 },
          ],
          { duration },
        )
        paragraph.finished.then(() => { if (!cleaned) body.style.visibility = 'hidden' }, done)
      }

      if (hasBody && paragraph) await paragraph.finished
      if (cleaned || skipping) return
      html.dataset.intro = 'handoff'
      // Straight from the paragraph wipe into the home page.
      reveal()
    } catch { done() }
  }

  if (!isEl(stage)) return done()
  root.addEventListener('click', skip)
  skipButton?.addEventListener('click', event => {
    event.stopPropagation()
    skip()
  })
  document.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
  root.dataset.introRan = '1'

  try {
    centre()
    requestAnimationFrame(() => { if (!started && !cleaned) centre() })
    if ('ResizeObserver' in window) {
      layout = new ResizeObserver(() => { if (!started && !cleaned) centre() })
      layout.observe(stage)
    }
  } catch { done() }

  const autoStart = async () => {
    try { await document.fonts?.ready } catch {}
    if (started || cleaned) return
    centre()
    startTimer = setTimeout(() => { if (!started && !cleaned) start() }, 450)
  }
  autoStart()
})()
