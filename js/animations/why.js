/**
 * Why Djamel Section Motion
 * - Masked heading reveal + eyebrow rule draw
 * - Progressive scroll-scrubbed editorial typography manifesto (SplitText words)
 *   where words transition from muted opacity (0.22) to full ink (1) and key phrases
 *   progressively illuminate in brand blue (#1647FF)
 * - Alternating directional card entrance + crisp step badge pop
 */

export function initWhy({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile }) {
  const section = document.querySelector('#why')
  if (!section) return

  const splits = []
  const cleanups = []
  const createSplit = (el, opts) => {
    if (!el) return null
    const instance =
      typeof splitText === 'function'
        ? splitText(el, opts)
        : SplitText
          ? SplitText.create(el, opts)
          : null
    if (instance) splits.push(instance)
    return instance
  }

  // 1. Section header: eyebrow rule draw + masked heading lines
  const header = section.querySelector('[data-anim="why-header"]')
  const eyebrow = section.querySelector('[data-anim="why-eyebrow"]')
  const rule = section.querySelector('[data-anim="why-rule"]')
  const heading = section.querySelector('[data-anim="why-heading"]')

  if (header) {
    const headerTl = gsap.timeline({
      scrollTrigger: {
        trigger: header,
        start: isMobile ? 'top 88%' : 'top 82%',
        toggleActions: 'play none none none',
      },
    })

    if (eyebrow) {
      headerTl.from(eyebrow, {
        y: 14,
        opacity: 0,
        duration: 0.5,
        ease: EASE.cinematic,
      })
    }

    if (rule) {
      headerTl.from(
        rule,
        {
          scaleX: 0,
          duration: 0.55,
          ease: EASE.expo,
        },
        0.08
      )
    }

    if (heading) {
      const headingSplit = createSplit(heading, {
        type: 'lines',
        mask: 'lines',
      })
      const targets = headingSplit?.lines?.length ? headingSplit.lines : [heading]
      headerTl.from(
        targets,
        {
          yPercent: 108,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: EASE.cinematic,
        },
        0.12
      )
    }
  }

  // 2. Editorial Manifesto: progressive scroll-scrubbed word & key-phrase illumination
  const manifestoWrap = section.querySelector('[data-anim="why-manifesto-wrap"]')
  const manifesto = section.querySelector('[data-anim="why-manifesto"]')
  const manifestoProgress = section.querySelector('[data-anim="why-manifesto-progress"]')

  if (manifestoWrap && manifesto) {
    const wordSplit = createSplit(manifesto, {
      type: 'words',
      wordsClass: 'why-word',
    })

    const words = wordSplit?.words?.length ? wordSplit.words : []

    if (words.length > 0) {
      const scrubTl = gsap.timeline({
        scrollTrigger: {
          trigger: manifestoWrap,
          start: isMobile ? 'top 86%' : 'top 80%',
          end: isMobile ? 'bottom 58%' : 'bottom 46%',
          scrub: isMobile ? 0.35 : 0.65,
        },
      })

      const step = 0.085
      const wordDuration = 0.34

      words.forEach((word, index) => {
        const isKeyPhrase = Boolean(word.closest('[data-anim="why-key-phrase"]'))
        const position = index * step

        if (isKeyPhrase) {
          scrubTl.fromTo(
            word,
            {
              opacity: 0.22,
              color: '#101010',
            },
            {
              opacity: 1,
              color: '#1647FF',
              duration: wordDuration,
              ease: 'none',
            },
            position
          )
        } else {
          scrubTl.fromTo(
            word,
            {
              opacity: 0.22,
            },
            {
              opacity: 1,
              duration: wordDuration,
              ease: 'none',
            },
            position
          )
        }
      })

      if (manifestoProgress) {
        const totalDuration = Math.max(scrubTl.duration(), 0.5)
        scrubTl.fromTo(
          manifestoProgress,
          { scaleX: 0 },
          { scaleX: 1, duration: totalDuration, ease: 'none' },
          0
        )
      }
    }
  }

  // 3. Four Why strength cards: alternating directional entrance + 3D icon & badge pop
  const cardsGrid = section.querySelector('[data-anim="why-cards"]')
  const cards = gsap.utils.toArray(section.querySelectorAll('[data-anim="why-card"]'))

  if (cardsGrid && cards.length > 0) {
    if (isMobile) {
      cards.forEach((card, index) => {
        const icon = card.querySelector('[data-anim="why-icon"]')
        const badge = card.querySelector('[data-anim="why-badge"]')
        const accent = card.querySelector('[data-anim="why-card-accent"]')
        const xOffset = index % 2 === 0 ? -12 : 12

        const cardTl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        })

        cardTl.from(card, {
          x: xOffset,
          y: 12,
          opacity: 0,
          duration: 0.58,
          ease: EASE.cinematic,
          clearProps: 'transform',
        })

        if (icon) {
          cardTl.from(
            icon,
            {
              scale: 0.82,
              y: 8,
              opacity: 0,
              duration: 0.44,
              ease: EASE.expo,
              clearProps: 'transform',
            },
            0.08
          )
        }

        if (badge) {
          cardTl.from(
            badge,
            {
              scale: 0.8,
              opacity: 0,
              duration: 0.42,
              ease: EASE.expo,
              clearProps: 'transform',
            },
            0.14
          )
        }

        if (accent) {
          cardTl.from(
            accent,
            {
              scaleX: 0,
              duration: 0.45,
              ease: EASE.cinematic,
            },
            0.18
          )
        }
      })
    } else {
      const cardsTl = gsap.timeline({
        scrollTrigger: {
          trigger: cardsGrid,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })

      const supportsHover = window.matchMedia('(hover: hover)').matches

      cards.forEach((card, index) => {
        const icon = card.querySelector('[data-anim="why-icon"]')
        const badge = card.querySelector('[data-anim="why-badge"]')
        const accent = card.querySelector('[data-anim="why-card-accent"]')
        const isLeftColumn = index % 2 === 0
        const startAt = index * 0.11

        cardsTl.from(
          card,
          {
            x: isLeftColumn ? -28 : 28,
            y: 14,
            opacity: 0,
            duration: 0.72,
            ease: EASE.cinematic,
            clearProps: 'transform',
          },
          startAt
        )

        if (icon) {
          cardsTl.from(
            icon,
            {
              scale: 0.76,
              y: 12,
              opacity: 0,
              duration: 0.56,
              ease: EASE.expo,
              clearProps: 'transform',
            },
            startAt + 0.1
          )

          if (supportsHover) {
            const onEnter = () => {
              gsap.to(icon, {
                y: -4,
                scale: 1.06,
                duration: 0.32,
                ease: EASE.expo,
                overwrite: 'auto',
              })
            }
            const onLeave = () => {
              gsap.to(icon, {
                y: 0,
                scale: 1,
                duration: 0.34,
                ease: EASE.smooth,
                overwrite: 'auto',
              })
            }
            card.addEventListener('mouseenter', onEnter)
            card.addEventListener('mouseleave', onLeave)
            cleanups.push(() => {
              card.removeEventListener('mouseenter', onEnter)
              card.removeEventListener('mouseleave', onLeave)
            })
          }
        }

        if (badge) {
          cardsTl.from(
            badge,
            {
              scale: 0.68,
              opacity: 0,
              duration: 0.5,
              ease: EASE.expo,
              clearProps: 'transform',
            },
            startAt + 0.16
          )
        }

        if (accent) {
          cardsTl.from(
            accent,
            {
              scaleX: 0,
              duration: 0.55,
              ease: EASE.cinematic,
            },
            startAt + 0.2
          )
        }
      })
    }
  }

  return () => {
    cleanups.forEach((fn) => fn())
    splits.forEach((s) => {
      if (s && s.isSplit) s.revert()
    })
  }
}
