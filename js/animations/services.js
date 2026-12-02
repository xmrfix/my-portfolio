/**
 * Services Section Motion Module — Djamel Eddine Portfolio
 * - Masked SplitText section heading + royal blue eyebrow rule draw
 * - Sequential card reveal timeline with crisp GPU transforms
 * - Independent staggered sub-timeline for bespoke PBR 3D service icons
 * - Refined desktop pointer hover micro-interactions (card lift, 3D icon tilt/float, arrow nudge)
 */

export function initServices({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile }) {
  const section = document.getElementById('services')
  if (!section || !gsap || !ScrollTrigger) return

  if (typeof section._djamelServicesCleanup === 'function') {
    section._djamelServicesCleanup()
  }

  const ease = {
    cinematic: EASE?.cinematic || 'power3.out',
    smooth: EASE?.smooth || 'power2.out',
    expo: EASE?.expo || 'expo.out',
    inOut: EASE?.inOut || 'power2.inOut',
  }

  const controller = new AbortController()
  const splits = []

  const createSplit = (target, options) => {
    if (!target) return null
    let instance = null
    try {
      if (typeof splitText === 'function') {
        instance = splitText(target, options)
      } else if (SplitText && typeof SplitText.create === 'function') {
        instance = SplitText.create(target, options)
      } else if (SplitText) {
        instance = new SplitText(target, options)
      }
    } catch {
      instance = null
    }
    if (instance) splits.push(instance)
    return instance
  }

  // 1. Section Header Reveal (blue rule draw + masked SplitText word slide)
  const header = section.querySelector('[data-anim="services-header"]')
  const rule = section.querySelector('[data-anim="services-rule"]')
  const eyebrow = section.querySelector('[data-anim="services-eyebrow"]')
  const heading = section.querySelector('[data-anim="services-heading"]')
  const subcopy = section.querySelector('[data-anim="services-subcopy"]')

  if (header) {
    const headingSplit = createSplit(heading, {
      type: 'lines,words',
      mask: 'lines',
    })

    const headerTl = gsap.timeline({
      scrollTrigger: {
        trigger: header,
        start: isMobile ? 'top 86%' : 'top 80%',
        toggleActions: 'play none none none',
      },
    })

    if (rule) {
      headerTl.from(rule, {
        scaleX: 0,
        duration: 0.55,
        ease: ease.expo,
      }, 0)
    }

    if (eyebrow) {
      headerTl.from(eyebrow, {
        x: -12,
        opacity: 0,
        duration: 0.45,
        ease: ease.cinematic,
      }, 0.1)
    }

    if (headingSplit && headingSplit.words && headingSplit.words.length > 0) {
      headerTl.from(headingSplit.words, {
        yPercent: 112,
        opacity: 0,
        duration: isMobile ? 0.62 : 0.72,
        stagger: isMobile ? 0.025 : 0.036,
        ease: ease.cinematic,
      }, 0.16)
    } else if (heading) {
      headerTl.from(heading, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        ease: ease.cinematic,
      }, 0.16)
    }

    if (subcopy) {
      headerTl.from(subcopy, {
        y: 18,
        opacity: 0,
        duration: 0.55,
        ease: ease.smooth,
      }, 0.42)
    }
  }

  // 2. Service Cards Sequential Reveal + Independent 3D Icon Sub-Timeline
  const grid = section.querySelector('[data-anim="services-grid"]')
  const cards = Array.from(section.querySelectorAll('[data-anim="service-card"]'))

  if (grid && cards.length > 0) {
    // Let GSAP exclusively own 3D icon transforms while preserving CSS hover shadow transition
    const iconImgs = cards
      .map((card) => card.querySelector('[data-anim="service-icon-img"]'))
      .filter(Boolean)
    if (iconImgs.length > 0) {
      gsap.set(iconImgs, {
        transition: 'filter 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }

    if (!isMobile) {
      // Desktop: cohesive sequential 4-card timeline + offset independent 3D icon sub-timeline
      const gridTl = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: 'top 76%',
          toggleActions: 'play none none none',
        },
      })

      const iconsSubTl = gsap.timeline()

      cards.forEach((card, idx) => {
        const cardStart = idx * 0.13
        const iconBox = card.querySelector('[data-anim="service-icon-box"]')
        const iconImg = card.querySelector('[data-anim="service-icon-img"]')
        const numberEl = card.querySelector('[data-anim="service-number"]')
        const arrow = card.querySelector('[data-anim="service-arrow"]')

        gridTl.fromTo(
          card,
          {
            y: 36,
            opacity: 0,
            clipPath: 'inset(0% 0% 10% 0% round 16px)',
          },
          {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.72,
            ease: ease.cinematic,
            clearProps: 'clipPath',
          },
          cardStart
        )

        if (numberEl) {
          gridTl.from(
            numberEl,
            {
              y: 10,
              opacity: 0,
              duration: 0.42,
              ease: ease.smooth,
            },
            cardStart + 0.22
          )
        }

        if (arrow) {
          gridTl.from(
            arrow,
            {
              x: -8,
              y: 4,
              opacity: 0,
              duration: 0.44,
              ease: ease.smooth,
            },
            cardStart + 0.28
          )
        }

        // Independent staggered 3D icon pop + perspective settle
        const iconOffset = idx * 0.13
        if (iconBox) {
          iconsSubTl.fromTo(
            iconBox,
            { scale: 0.78, y: 14, opacity: 0 },
            { scale: 1, y: 0, opacity: 1, duration: 0.56, ease: ease.expo },
            iconOffset
          )
        }

        if (iconImg) {
          iconsSubTl.fromTo(
            iconImg,
            { rotateY: -14, rotateX: 6, scale: 0.92, transformPerspective: 800 },
            { rotateY: 0, rotateX: 0, scale: 1, duration: 0.62, ease: ease.cinematic },
            iconOffset + 0.06
          )
        }
      })

      // Offset the entire icon sub-timeline slightly after card frames begin arriving
      gridTl.add(iconsSubTl, 0.16)
    } else {
      // Mobile / Tablet: per-card ScrollTrigger so every card reveals cleanly on scroll
      cards.forEach((card) => {
        const iconBox = card.querySelector('[data-anim="service-icon-box"]')
        const iconImg = card.querySelector('[data-anim="service-icon-img"]')
        const arrow = card.querySelector('[data-anim="service-arrow"]')

        const cardTl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            toggleActions: 'play none none none',
          },
        })

        cardTl.fromTo(
          card,
          { y: 28, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.62, ease: ease.cinematic },
          0
        )

        const iconSubTl = gsap.timeline()
        if (iconBox) {
          iconSubTl.fromTo(
            iconBox,
            { scale: 0.78, y: 10, opacity: 0 },
            { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: ease.expo },
            0
          )
        }
        if (iconImg) {
          iconSubTl.fromTo(
            iconImg,
            { scale: 0.92 },
            { scale: 1, duration: 0.44, ease: ease.cinematic },
            0.05
          )
        }
        cardTl.add(iconSubTl, 0.15)

        if (arrow) {
          cardTl.from(
            arrow,
            { x: -6, y: 3, opacity: 0, duration: 0.38, ease: ease.smooth },
            0.22
          )
        }
      })
    }
  }

  // 3. Refined Desktop Pointer Hover Micro-Interactions
  const supportsHover =
    !isMobile &&
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches

  if (supportsHover && cards.length > 0) {
    cards.forEach((card) => {
      const iconImg = card.querySelector('[data-anim="service-icon-img"]')
      const arrow = card.querySelector('[data-anim="service-arrow"]')

      const onEnter = () => {
        gsap.to(card, {
          y: -6,
          duration: 0.3,
          ease: ease.smooth,
          overwrite: 'auto',
        })
        if (iconImg) {
          gsap.to(iconImg, {
            y: -5,
            scale: 1.08,
            rotateY: 8,
            rotateX: -4,
            transformPerspective: 800,
            duration: 0.36,
            ease: ease.expo,
            overwrite: 'auto',
          })
        }
        if (arrow) {
          gsap.to(arrow, {
            x: 5,
            y: -3,
            duration: 0.28,
            ease: ease.smooth,
            overwrite: 'auto',
          })
        }
      }

      const onLeave = () => {
        gsap.to(card, {
          y: 0,
          duration: 0.36,
          ease: ease.cinematic,
          overwrite: 'auto',
        })
        if (iconImg) {
          gsap.to(iconImg, {
            y: 0,
            scale: 1,
            rotateY: 0,
            rotateX: 0,
            duration: 0.38,
            ease: ease.cinematic,
            overwrite: 'auto',
          })
        }
        if (arrow) {
          gsap.to(arrow, {
            x: 0,
            y: 0,
            duration: 0.3,
            ease: ease.smooth,
            overwrite: 'auto',
          })
        }
      }

      card.addEventListener('mouseenter', onEnter, { signal: controller.signal })
      card.addEventListener('mouseleave', onLeave, { signal: controller.signal })
      card.addEventListener(
        'focusin',
        () => {
          if (card.matches(':focus-visible')) onEnter()
        },
        { signal: controller.signal }
      )
      card.addEventListener('focusout', onLeave, { signal: controller.signal })
    })
  }

  const cleanup = () => {
    controller.abort()
    splits.forEach((instance) => {
      try {
        if (instance && typeof instance.revert === 'function') {
          instance.revert()
        }
      } catch {
        // Already reverted by engine or matchMedia
      }
    })
    splits.length = 0
    delete section._djamelServicesCleanup
  }

  section._djamelServicesCleanup = cleanup
  return cleanup
}
