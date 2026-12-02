(() => {
  // 1. Header shadow on scroll
  const header = document.getElementById('site-header')
  if (header) {
    const toggleHeaderShadow = () => {
      if (window.scrollY > 12) {
        header.classList.add('shadow-[0_6px_24px_rgba(16,16,16,0.05)]')
      } else {
        header.classList.remove('shadow-[0_6px_24px_rgba(16,16,16,0.05)]')
      }
    }
    window.addEventListener('scroll', toggleHeaderShadow, { passive: true })
    toggleHeaderShadow()
  }

  // 2. Mobile navigation toggle
  const menuToggle = document.getElementById('mobile-menu-toggle')
  const mobileNav = document.getElementById('mobile-nav')
  const iconMenu = document.getElementById('icon-menu')
  const iconClose = document.getElementById('icon-close')

  const setMobileMenu = (open) => {
    if (!menuToggle || !mobileNav) return
    menuToggle.setAttribute('aria-expanded', String(open))
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu')
    mobileNav.classList.toggle('hidden', !open)
    if (iconMenu && iconClose) {
      iconMenu.classList.toggle('hidden', open)
      iconClose.classList.toggle('hidden', !open)
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true'
      setMobileMenu(!isOpen)
    })

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false))
    })

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMobileMenu(false)
    })
  }

  // 3. Smooth anchor navigation via Lenis (window.djamelScrollTo)
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (!link) return

    const href = link.getAttribute('href')
    if (!href) return

    if (typeof window.djamelScrollTo !== 'function') return

    if (href === '#top' || href === '#') {
      event.preventDefault()
      setMobileMenu(false)
      window.djamelScrollTo(0)
      if (href === '#top' && window.location.hash !== '#top') {
        try {
          window.history.pushState(null, '', '#top')
        } catch {
          // Ignore history pushState restrictions
        }
      }
      return
    }

    let targetEl = null
    try {
      targetEl = document.querySelector(href)
    } catch {
      return
    }

    if (!targetEl) return

    event.preventDefault()
    setMobileMenu(false)
    window.djamelScrollTo(targetEl)

    if (window.location.hash !== href) {
      try {
        window.history.pushState(null, '', href)
      } catch {
        // Ignore history pushState restrictions
      }
    }
  })

  // 4. Accessible FAQ accordion (refreshes GSAP ScrollTrigger after height change)
  let faqRefreshTimer = null
  const refreshScrollTriggers = () => {
    window.clearTimeout(faqRefreshTimer)
    faqRefreshTimer = null
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      window.ScrollTrigger.refresh()
    }
  }

  const scheduleFaqRefresh = (panel) => {
    window.clearTimeout(faqRefreshTimer)
    if (panel) {
      const onTransitionEnd = (e) => {
        if (e.propertyName === 'grid-template-rows') {
          panel.removeEventListener('transitionend', onTransitionEnd)
          refreshScrollTriggers()
        }
      }
      panel.addEventListener('transitionend', onTransitionEnd)
    }
    faqRefreshTimer = window.setTimeout(refreshScrollTriggers, 320)
  }

  document.querySelectorAll('.faq-trigger').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item')
      if (!item) return
      const isOpen = item.getAttribute('data-open') === 'true'
      const panel = item.querySelector('.faq-panel')

      document.querySelectorAll('.faq-item').forEach((other) => {
        other.setAttribute('data-open', 'false')
        const otherBtn = other.querySelector('.faq-trigger')
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false')
      })

      if (!isOpen) {
        item.setAttribute('data-open', 'true')
        button.setAttribute('aria-expanded', 'true')
      }

      scheduleFaqRefresh(panel)
    })
  })

  // 5. Pre-select service when clicking a service card or project CTA
  const serviceSelect = document.getElementById('service-select')
  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!serviceSelect) return
      const serviceName = trigger.getAttribute('data-select-service')
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value === serviceName
      )
      if (match) serviceSelect.value = serviceName
    })
  })

  // 6. Copy email button
  const copyBtn = document.getElementById('copy-email-btn')
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email')
      if (!email) return
      try {
        await navigator.clipboard.writeText(email)
        copyBtn.textContent = 'Copied!'
        setTimeout(() => {
          copyBtn.textContent = 'Copy Email'
        }, 2200)
      } catch {
        window.location.href = `mailto:${email}`
      }
    })
  }

  // 7. Contact form submission via Web3Forms + hCaptcha
  const contactForm = document.getElementById('contact-form')
  const formStatus = document.getElementById('form-status')
  const submitBtn = document.getElementById('contact-submit-btn')
  const submitLabel = document.getElementById('contact-submit-label')
  const localhostNote = document.getElementById('hcaptcha-localhost-note')
  const captchaWidget = contactForm ? contactForm.querySelector('.h-captcha') : null
  const isLocalPreview =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:'

  if (isLocalPreview && localhostNote && captchaWidget) {
    captchaWidget.classList.add('hidden')
    localhostNote.classList.remove('hidden')
    localhostNote.classList.add('inline-flex')
  }

  const setFormStatus = (text, tone = 'muted') => {
    if (!formStatus) return
    formStatus.textContent = text
    formStatus.classList.remove('text-[#777777]', 'text-[#15803d]', 'text-[#dc2626]')
    if (tone === 'success') {
      formStatus.classList.add('text-[#15803d]')
    } else if (tone === 'error') {
      formStatus.classList.add('text-[#dc2626]')
    } else {
      formStatus.classList.add('text-[#777777]')
    }
  }

  const RATE_LIMIT_KEY = 'djamel_contact_last_sent_at'
  const ONE_HOUR_MS = 60 * 60 * 1000

  const getRemainingCooldownMinutes = () => {
    try {
      const lastSent = Number(window.localStorage.getItem(RATE_LIMIT_KEY) || 0)
      if (!lastSent) return 0
      const elapsed = Date.now() - lastSent
      if (elapsed >= ONE_HOUR_MS) {
        window.localStorage.removeItem(RATE_LIMIT_KEY)
        return 0
      }
      return Math.max(1, Math.ceil((ONE_HOUR_MS - elapsed) / 60000))
    } catch {
      return 0
    }
  }

  const syncCooldownState = () => {
    const remaining = getRemainingCooldownMinutes()
    if (remaining > 0) {
      if (submitBtn) submitBtn.disabled = true
      if (submitLabel) submitLabel.textContent = `Wait ${remaining}m (1 / hour)`
      setFormStatus(
        `Limit reached: 1 message per hour. Please wait ${remaining} minute${remaining === 1 ? '' : 's'}.`,
        'error'
      )
      return true
    }
    if (submitBtn) submitBtn.disabled = false
    if (submitLabel) submitLabel.textContent = 'Send Project Inquiry'
    return false
  }

  if (contactForm) {
    syncCooldownState()
    window.setInterval(syncCooldownState, 30000)

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault()

      if (syncCooldownState()) {
        return
      }

      const formData = new FormData(contactForm)
      const hCaptcha = String(formData.get('h-captcha-response') || '').trim()

      if (!isLocalPreview && !hCaptcha) {
        setFormStatus('Please complete the hCaptcha verification before sending.', 'error')
        return
      }

      if (submitBtn) submitBtn.disabled = true
      if (submitLabel) submitLabel.textContent = 'Sending...'
      setFormStatus('Sending your message to Djamel...', 'muted')

      let sentSuccessfully = false
      try {
        const payload = Object.fromEntries(formData)
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        })
        const data = await res.json()

        if (res.ok && data.success) {
          sentSuccessfully = true
          try {
            window.localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))
          } catch {
            // Ignore storage errors in restricted browsing modes
          }
          setFormStatus('Message sent! Limit: 1 message per hour. Djamel will reply soon.', 'success')
          contactForm.reset()
          if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
            window.hcaptcha.reset()
          }
          if (submitBtn) submitBtn.disabled = true
          if (submitLabel) submitLabel.textContent = 'Sent (Wait 60m)'
        } else {
          setFormStatus(
            data.message || 'Could not send message. Please try again or email djamel.dev@outlook.com.',
            'error'
          )
        }
      } catch {
        setFormStatus(
          'Network error. Please try again or email djamel.dev@outlook.com directly.',
          'error'
        )
      } finally {
        if (!sentSuccessfully) {
          if (submitBtn) submitBtn.disabled = false
          if (submitLabel) submitLabel.textContent = 'Send Project Inquiry'
        }
      }
    })
  }

  // 8. 16:9 Full-Screen Project Big Mode Modal
  const fsModal = document.getElementById('project-fullscreen-modal')
  const projectCards = Array.from(document.querySelectorAll('[data-anim="project-card"]'))
  if (fsModal && projectCards.length > 0) {
    const fsCounter = document.getElementById('fs-project-counter')
    const fsTitle = document.getElementById('fs-project-title')
    const fsCategory = document.getElementById('fs-project-category')
    const fsImage = document.getElementById('fs-project-image')
    const fsDesc = document.getElementById('fs-project-desc')
    const fsTech = document.getElementById('fs-project-tech')
    const fsLive = document.getElementById('fs-project-live')
    const fsClose = document.getElementById('fs-close-btn')
    const fsPrevBtns = [
      document.getElementById('fs-prev-btn'),
      document.getElementById('fs-prev-mobile'),
    ].filter(Boolean)
    const fsNextBtns = [
      document.getElementById('fs-next-btn'),
      document.getElementById('fs-next-mobile'),
    ].filter(Boolean)

    let activeFsIndex = 0

    const renderFsProject = (idx) => {
      const total = projectCards.length
      activeFsIndex = ((idx % total) + total) % total
      const card = projectCards[activeFsIndex]
      if (!card) return

      const name = card.dataset.projectName || ''
      const category = card.dataset.projectCategory || ''
      const image = card.dataset.projectImage || ''
      const desc = card.dataset.projectDescription || ''
      const tech = card.dataset.projectTech || ''
      const url = card.dataset.projectUrl || ''

      if (fsCounter) {
        fsCounter.textContent = `${String(activeFsIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
      }
      if (fsTitle) fsTitle.textContent = name
      if (fsCategory) fsCategory.textContent = category
      if (fsImage) {
        fsImage.src = image
        fsImage.alt = `${name} 16:9 preview`
      }
      if (fsDesc) fsDesc.textContent = desc
      if (fsTech) fsTech.textContent = tech
      if (fsLive) {
        if (url) {
          fsLive.href = url
          fsLive.classList.remove('hidden')
          fsLive.classList.add('inline-flex')
        } else {
          fsLive.href = '#'
          fsLive.classList.add('hidden')
          fsLive.classList.remove('inline-flex')
        }
      }
    }

    const openFsModal = (idx) => {
      renderFsProject(idx)
      fsModal.classList.remove('hidden')
      document.body.style.overflow = 'hidden'
      if (window.djamelLenis && typeof window.djamelLenis.stop === 'function') {
        window.djamelLenis.stop()
      }
      if (fsClose) fsClose.focus()
    }

    const closeFsModal = () => {
      fsModal.classList.add('hidden')
      document.body.style.overflow = ''
      if (window.djamelLenis && typeof window.djamelLenis.start === 'function') {
        window.djamelLenis.start()
      }
    }

    document.querySelectorAll('[data-project-fullscreen]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const idx = Number(trigger.getAttribute('data-project-fullscreen') || 0)
        openFsModal(idx)
      })
    })

    if (fsClose) fsClose.addEventListener('click', closeFsModal)
    fsPrevBtns.forEach((btn) => btn.addEventListener('click', () => renderFsProject(activeFsIndex - 1)))
    fsNextBtns.forEach((btn) => btn.addEventListener('click', () => renderFsProject(activeFsIndex + 1)))

    fsModal.addEventListener('click', (e) => {
      if (e.target === fsModal) closeFsModal()
    })

    window.addEventListener('keydown', (e) => {
      if (fsModal.classList.contains('hidden')) return
      if (e.key === 'Escape') closeFsModal()
      if (e.key === 'ArrowLeft') renderFsProject(activeFsIndex - 1)
      if (e.key === 'ArrowRight') renderFsProject(activeFsIndex + 1)
    })
  }
})()
