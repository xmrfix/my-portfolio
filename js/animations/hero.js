/**
 * Djamel Eddine Portfolio — Hero & Header Creative Motion Module
 * Cinematic opening master timeline + connected scroll choreography into About.
 * GPU-composited properties only (transform & opacity).
 */

let hasPlayedHeroIntro = false

export function initHero({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile } = {}) {
  const heroSection = document.querySelector('[data-anim="hero-section"]')
  if (!heroSection || !gsap) return

  const easeCinematic = EASE?.cinematic || 'power3.out'
  const easeSmooth = EASE?.smooth || 'power2.out'
  const easeExpo = EASE?.expo || 'expo.out'

  const splits = []
  const cleanupListeners = []

  const createSplit = (target, options) => {
    if (!target) return null
    let instance = null
    if (typeof splitText === 'function') {
      instance = splitText(target, options)
    } else if (SplitText) {
      instance = typeof SplitText.create === 'function'
        ? SplitText.create(target, options)
        : new SplitText(target, options)
    }
    if (instance) splits.push(instance)
    return instance
  }

  // Header hooks
  const headerLogo = document.querySelector('[data-anim="header-logo"]')
  const headerLogoDot = document.querySelector('[data-anim="header-logo-dot"]')
  const headerLeft = document.querySelector('[data-anim="header-left"]')
  const headerRight = document.querySelector('[data-anim="header-right"]')
  const headerNavLinks = Array.from(document.querySelectorAll('[data-anim="header-nav-link"]'))

  // Hero hooks
  const bgGrid = heroSection.querySelector('[data-anim="hero-bg-grid"]')
  const eyebrow = heroSection.querySelector('[data-anim="hero-eyebrow"]')
  const eyebrowDot = heroSection.querySelector('[data-anim="hero-eyebrow-dot"]')
  const headlineParts = Array.from(heroSection.querySelectorAll('[data-anim="hero-headline-part"]'))
  const selectionFill = heroSection.querySelector('[data-anim="selection-fill"]')
  const selectionFrame = heroSection.querySelector('[data-anim="selection-frame"]')
  const selectionHandles = Array.from(heroSection.querySelectorAll('[data-anim="selection-handle"]'))
  const subtitle = heroSection.querySelector('[data-anim="hero-subtitle"]')
  const ctas = Array.from(heroSection.querySelectorAll('[data-anim="hero-cta"]'))
  const laptopPerspective = heroSection.querySelector('[data-anim="hero-laptop-perspective"]')
  const laptopCard = heroSection.querySelector('[data-anim="hero-laptop-card"]')
  const laptopImg = heroSection.querySelector('[data-anim="hero-laptop-img"]')
  const baseTextureDrift = heroSection.querySelector('[data-anim="hero-base-texture-drift"]')
  const baseItems = Array.from(heroSection.querySelectorAll('[data-anim="hero-base-item"]'))

  const shouldPlayIntro = !hasPlayedHeroIntro && (typeof window === 'undefined' || window.scrollY < 160)
  hasPlayedHeroIntro = true

  // Split "MORE" and "THAN A WEBSITE" into chars with word-level masks only for the opening reveal.
  // On subsequent viewport width resizes, native text flows freely without flashing header/hero.
  if (shouldPlayIntro) {
    const allHeadlineChars = []
    headlineParts.forEach((part) => {
      const split = createSplit(part, {
        type: 'chars,words',
        mask: 'words',
      })
      if (split?.masks?.length) {
        gsap.set(split.masks, {
          paddingBottom: '0.04em',
          marginBottom: '-0.04em',
        })
      }
      if (split?.chars?.length) {
        allHeadlineChars.push(...split.chars)
      }
    })

    // Master opening timeline (~1.4s mobile, ~1.55s desktop)
    const introTl = gsap.timeline({
      defaults: {
        ease: easeCinematic,
      },
    })

    // a) Header smooth entrance: logo + WhatsApp/Email + nav links staggered crisply
    if (headerLogo) {
      introTl.fromTo(
        headerLogo,
        { y: -18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.52, clearProps: 'transform,opacity' },
        0
      )
    }

    const headerSides = [headerLeft, headerRight].filter(Boolean)
    if (headerSides.length) {
      introTl.fromTo(
        headerSides,
        { y: -18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, stagger: 0.06, clearProps: 'transform,opacity' },
        0.06
      )
    }

    if (headerLogoDot) {
      introTl.fromTo(
        headerLogoDot,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.34, ease: easeExpo, clearProps: 'transform,opacity' },
        0.18
      )
    }

    if (!isMobile && headerNavLinks.length) {
      introTl.fromTo(
        headerNavLinks,
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, stagger: 0.035, clearProps: 'transform,opacity' },
        0.12
      )
    }

    // b) Hero status eyebrow pill enters cleanly
    if (eyebrow) {
      introTl.fromTo(
        eyebrow,
        { y: 16, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.48, clearProps: 'transform,opacity' },
        0.14
      )
    }

    if (eyebrowDot) {
      introTl.fromTo(
        eyebrowDot,
        { scale: 0 },
        { scale: 1, duration: 0.32, ease: easeExpo, clearProps: 'transform' },
        0.24
      )
    }

    // c) Hero headline "MORE THAN A WEBSITE" character-by-character masked upward reveal
    if (allHeadlineChars.length) {
      introTl.fromTo(
        allHeadlineChars,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.54 : 0.64,
          stagger: isMobile ? 0.017 : 0.021,
          ease: easeExpo,
        },
        0.2
      )
    }

    // d) Blue text-selection effect around "MORE"
    // Sweep #EAF1FF fill left-to-right -> activate #1647FF frame -> snap 4 corner handles cleanly
    if (selectionFill) {
      introTl.fromTo(
        selectionFill,
        { scaleX: 0, opacity: 0.7 },
        {
          scaleX: 1,
          opacity: 1,
          transformOrigin: 'left center',
          duration: 0.48,
          ease: easeExpo,
        },
        0.4
      )
    }

    if (selectionFrame) {
      introTl.fromTo(
        selectionFrame,
        { opacity: 0, scaleX: 0.94, scaleY: 0.94 },
        {
          opacity: 1,
          scaleX: 1,
          scaleY: 1,
          transformOrigin: 'left center',
          duration: 0.36,
          ease: easeCinematic,
        },
        0.52
      )
    }

    if (selectionHandles.length) {
      introTl.fromTo(
        selectionHandles,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.28,
          stagger: 0.045,
          ease: easeExpo,
        },
        0.62
      )
    }

    // e) Subtitle and CTA buttons stagger crisply
    if (subtitle) {
      introTl.fromTo(
        subtitle,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.56, clearProps: 'transform,opacity' },
        0.6
      )
    }

    if (ctas.length) {
      introTl.fromTo(
        ctas,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.52,
          stagger: 0.085,
          clearProps: 'transform,opacity',
        },
        0.72
      )
    }

    // f) MacBook Pro mockup entrance with subtle 3D perspective on desktop, lightweight on mobile
    if (laptopCard) {
      if (isMobile) {
        introTl.fromTo(
          laptopCard,
          { scale: 0.95, y: 28, opacity: 0, transformOrigin: 'center bottom' },
          { scale: 1, y: 0, opacity: 1, duration: 0.64, ease: easeCinematic },
          0.74
        )
      } else {
        introTl.fromTo(
          laptopCard,
          {
            rotateX: 10,
            scale: 0.94,
            y: 44,
            opacity: 0,
            transformPerspective: 1400,
            transformOrigin: 'center bottom',
          },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.78,
            ease: easeExpo,
          },
          0.76
        )
      }
    }

    if (baseItems.length) {
      introTl.fromTo(
        baseItems,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.065,
          ease: easeSmooth,
          clearProps: 'transform,opacity',
        },
        0.96
      )
    }
  } else {
    const settledEls = [
      headerLogo,
      headerLogoDot,
      headerLeft,
      headerRight,
      ...headerNavLinks,
      eyebrow,
      eyebrowDot,
      selectionFill,
      selectionFrame,
      ...selectionHandles,
      subtitle,
      ...ctas,
      laptopCard,
      ...baseItems,
    ].filter(Boolean)

    if (settledEls.length) {
      gsap.set(settledEls, { clearProps: 'transform,opacity' })
    }
  }

  // Subtle GPU hover lift for desktop CTAs (no CSS transition-all fighting GSAP)
  if (!isMobile && ctas.length) {
    ctas.forEach((btn) => {
      const onEnter = () => {
        gsap.to(btn, { y: -2, duration: 0.22, ease: easeSmooth, overwrite: 'auto' })
      }
      const onLeave = () => {
        gsap.to(btn, { y: 0, duration: 0.24, ease: easeSmooth, overwrite: 'auto' })
      }
      btn.addEventListener('pointerenter', onEnter)
      btn.addEventListener('pointerleave', onLeave)
      cleanupListeners.push(() => {
        btn.removeEventListener('pointerenter', onEnter)
        btn.removeEventListener('pointerleave', onLeave)
      })
    })
  }

  // Connected scroll choreography leaving Hero -> bridging into About
  // Uses separate outer/inner targets from introTl so scroll never fights the opening animation.
  if (ScrollTrigger) {
    const exitTl = gsap.timeline({
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: isMobile ? 0.35 : 0.6,
        invalidateOnRefresh: true,
      },
    })

    if (laptopPerspective) {
      exitTl.to(
        laptopPerspective,
        {
          y: isMobile ? -12 : -30,
          ease: 'none',
        },
        0
      )
    }

    if (laptopImg) {
      exitTl.to(
        laptopImg,
        {
          scale: isMobile ? 1.025 : 1.055,
          yPercent: isMobile ? 1.5 : 3.2,
          ease: 'none',
        },
        0
      )
    }

    if (baseTextureDrift) {
      exitTl.to(
        baseTextureDrift,
        {
          xPercent: isMobile ? -3 : -7,
          ease: 'none',
        },
        0
      )
    }

    if (bgGrid) {
      exitTl.to(
        bgGrid,
        {
          y: isMobile ? 28 : 72,
          ease: 'none',
        },
        0
      )
    }
  }

  return () => {
    cleanupListeners.forEach((fn) => fn())
    splits.forEach((split) => {
      try {
        if (split && split.isSplit && typeof split.revert === 'function') {
          split.revert()
        }
      } catch {
        // Already reverted by shared engine
      }
    })
  }
}
