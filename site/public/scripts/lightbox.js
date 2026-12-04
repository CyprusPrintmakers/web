(() => {
  if (window.__cpLightbox) return
  window.__cpLightbox = true

  const dialogFor = () => document.querySelector('dialog[data-lightbox]')

  document.addEventListener('click', event => {
    const target = event.target
    if (!(target instanceof Element)) return

    const link = target.closest('a[data-lightbox]')
    if (link instanceof HTMLAnchorElement) {
      const dialog = dialogFor()
      const image = dialog?.querySelector('[data-lightbox-image]')
      if (!(dialog instanceof HTMLDialogElement) || !(image instanceof HTMLImageElement)) return

      // Capture before the client router sees the link and navigates away.
      event.preventDefault()
      event.stopPropagation()
      const src = link.getAttribute('href')
      if (!src) return
      image.src = src
      image.alt = link.getAttribute('data-lightbox-alt') ?? ''
      if (!dialog.open) dialog.showModal()
      return
    }

    const dialog = target.closest('dialog[data-lightbox]')
    if (!(dialog instanceof HTMLDialogElement)) return
    if (target.closest('[data-lightbox-close]') || target === dialog) dialog.close()
  }, true)
})()
