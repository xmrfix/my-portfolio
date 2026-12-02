/**
 * Djamel Eddine Portfolio — About Section Typography & Depth Motion Module
 * Line-by-line SplitText reveals, progressive brand-blue phrase highlights,
 * architectural background grid scrub, and layered principle depth.
 */

export function initAbout({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile } = {}) {
  const aboutSection = document.querySelector('[data-anim="about-section"]')
  if (!aboutSection || !gsap || !ScrollTrigger) return

  const easeCinematic = EASE?.cinematic || 'power3.out'
  const easeSmooth = EASE?.smooth || 'power2.out'
  const easeExpo = EASE?.expo || 'expo.out'

  const splits = []

  const createLineSplit = (target) => {
    if (!target) return null
    const options = {
      type: 'lines',
      mask: 'lines',
      deepSlice: true,
    }
    let instance = null
    if (typeof splitText === 'function') {
      instance = splitText(target, options)
    } else if (SplitText) {
      instance = typeof SplitText.create === 'function'
        ? SplitText.create(target, options)
        : new SplitText(target, options)
    }

    if (instance?.masks?.length) {
      // Extra descender breathing room inside clip masks so g/y/p never clip
      gsap.set(instance.masks, {
        paddingBottom: '0.09em',
        marginBottom: '-0.09em',
      })
    }

    if (instance) splits.push(instance)
    return instance
  }

  // DOM hooks
  const bgGrid = aboutSection.querySelector('[data-anim="about-bg-grid"]')
  const bgAccent = aboutSection.querySelector('[data-anim="about-bg-accent"]')
  const leftCol = aboutSection.querySelector('[data-anim="about-left"]')
  const rightCol = aboutSection.querySelector('[data-anim="about-right"]')
  const eyebrow = aboutSection.querySelector('[data-anim="about-eyebrow"]')
  const heading = aboutSection.querySelector('[data-anim="about-heading"]')
  const divider = aboutSection.querySelector('[data-anim="about-divider"]')
  const lead = aboutSection.querySelector('[data-anim="about-lead"]')
  const paragraphs = Array.from(aboutSection.querySelectorAll('[data-anim="about-paragraph"]'))
  const principlesContainer = aboutSection.querySelector('[data-anim="about-principles"]')
  const principlesRule = aboutSection.querySelector('[data-anim="about-principles-rule"]')
  const principleWraps = Array.from(aboutSection.querySelectorAll('[data-anim="about-principle-wrap"]'))
  const principles = Array.from(aboutSection.querySelectorAll('[data-anim="about-principle"]'))
  const principleIcons = Array.from(aboutSection.querySelectorAll('[data-anim="about-principle-icon"]'))
  const principleAccents = Array.from(aboutSection.querySelectorAll('[data-anim="about-principle-accent"]'))

  // a) Subtle layered background grid & architectural depth accent (scrub: true, transform only)
  if (bgGrid || (!isMobile && bgAccent)) {
    const bgTl = gsap.timeline({
      scrollTrigger: {
        trigger: aboutSection,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })

    if (bgGrid) {
      bgTl.fromTo(
        bgGrid,
        { y: isMobile ? -16 : -42 },
        { y: isMobile ? 16 : 42, ease: 'none' },
        0
      )
    }

    if (!isMobile && bgAccent) {
      bgTl.fromTo(
        bgAccent,
        { y: -56, x: 10 },
        { y: 56, x: -10, ease: 'none' },
        0
      )
    }
  }

  // b) Line-by-line typography reveals via GSAP SplitText
  const eyebrowSplit = createLineSplit(eyebrow)
  const headingSplit = createLineSplit(heading)

  if (leftCol && (eyebrowSplit?.lines?.length || headingSplit?.lines?.length || divider)) {
    const leftTl = gsap.timeline({
      scrollTrigger: {
        trigger: leftCol,
        start: isMobile ? 'top 88%' : 'top 80%',
        toggleActions: 'play none none none',
      },
    })

    if (eyebrowSplit?.lines?.length) {
      leftTl.fromTo(
        eyebrowSplit.lines,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.05,
          ease: easeCinematic,
        },
        0
      )
    }

    if (headingSplit?.lines?.length) {
      leftTl.fromTo(
        headingSplit.lines,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.62 : 0.78,
          stagger: isMobile ? 0.055 : 0.085,
          ease: easeExpo,
        },
        0.08
      )
    }

    if (divider) {
      leftTl.fromTo(
        divider,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.62, ease: easeExpo },
        0.26
      )
    }
  }

  // Lead statement line-by-line reveal
  const leadSplit = createLineSplit(lead)
  if (lead && leadSplit?.lines?.length) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: lead,
          start: isMobile ? 'top 88%' : 'top 82%',
          toggleActions: 'play none none none',
        },
      })
      .fromTo(
        leadSplit.lines,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.58 : 0.72,
          stagger: isMobile ? 0.05 : 0.075,
          ease: easeCinematic,
        }
      )
  }

  // Body paragraphs line-by-line reveal
  paragraphs.forEach((paragraph) => {
    const paraSplit = createLineSplit(paragraph)
    if (!paraSplit?.lines?.length) return

    gsap
      .timeline({
        scrollTrigger: {
          trigger: paragraph,
          start: isMobile ? 'top 90%' : 'top 85%',
          toggleActions: 'play none none none',
        },
      })
      .fromTo(
        paraSplit.lines,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.52 : 0.64,
          stagger: isMobile ? 0.038 : 0.055,
          ease: easeSmooth,
        }
      )
  })

  // c) Progressive strategic phrase illumination into brand blue #1647FF
  // Queried AFTER SplitText runs so multi-line sliced highlight spans are all captured.
  const highlights = Array.from(aboutSection.querySelectorAll('[data-anim="about-highlight"]'))
  if (highlights.length && rightCol) {
    const highlightTl = gsap.timeline({
      scrollTrigger: isMobile
        ? {
            trigger: rightCol,
            start: 'top 78%',
            toggleActions: 'play none none none',
          }
        : {
            trigger: rightCol,
            start: 'top 72%',
            end: 'bottom 58%',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
    })

    highlights.forEach((span, idx) => {
      const parentBlock = span.closest('[data-base-color]')
      const baseColor = parentBlock?.getAttribute('data-base-color') || '#777777'

      highlightTl.fromTo(
        span,
        {
          color: baseColor,
          textDecorationColor: 'rgba(22, 71, 255, 0)',
        },
        {
          color: '#1647FF',
          textDecorationColor: 'rgba(22, 71, 255, 0.42)',
          duration: isMobile ? 0.55 : 0.6,
          ease: easeSmooth,
        },
        idx * (isMobile ? 0.14 : 0.22)
      )
    })
  }

  // d) 3 Principles (Focus, Collaboration, Standard): staggered reveal + desktop parallax depth
  if (principlesContainer && principles.length) {
    const principlesTl = gsap.timeline({
      scrollTrigger: {
        trigger: principlesContainer,
        start: isMobile ? 'top 90%' : 'top 86%',
        toggleActions: 'play none none none',
      },
    })

    if (principlesRule) {
      principlesTl.fromTo(
        principlesRule,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.68, ease: easeExpo },
        0
      )
    }

    principlesTl.fromTo(
      principles,
      { y: isMobile ? 16 : 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: isMobile ? 0.5 : 0.64,
        stagger: isMobile ? 0.08 : 0.12,
        ease: easeCinematic,
        clearProps: 'transform,opacity',
      },
      0.08
    )

    if (principleIcons.length) {
      principlesTl.fromTo(
        principleIcons,
        { scale: 0.8, y: isMobile ? 10 : 12, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: isMobile ? 0.46 : 0.56,
          stagger: isMobile ? 0.08 : 0.12,
          ease: easeExpo,
          clearProps: 'transform,opacity',
        },
        0.14
      )
    }

    if (principleAccents.length) {
      principlesTl.fromTo(
        principleAccents,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.48,
          stagger: isMobile ? 0.08 : 0.12,
          ease: easeExpo,
        },
        0.16
      )
    }

    // Layered depth parallax across the 3 principle columns on desktop only
    // Animates outer wrappers so it never collides with inner card reveal.
    if (!isMobile && principleWraps.length) {
      const startOffsets = [0, 14, 28]
      const endOffsets = [0, -6, -12]

      const depthTl = gsap.timeline({
        scrollTrigger: {
          trigger: principlesContainer,
          start: 'top bottom',
          end: 'bottom 38%',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      principleWraps.forEach((wrap, idx) => {
        const fromY = startOffsets[idx] ?? idx * 14
        const toY = endOffsets[idx] ?? idx * -6
        if (fromY === 0 && toY === 0) return

        depthTl.fromTo(
          wrap,
          { y: fromY },
          { y: toY, ease: 'none' },
          0
        )
      })
    }
  }

  return () => {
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
