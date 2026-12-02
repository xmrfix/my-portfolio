/**
 * Flow Sections Motion: Development Process, Technologies, FAQ
 * Each section has its own purposeful visual grammar:
 * - Process: scroll-scrubbed horizontal timeline track (desktop) illuminating stages 01 -> 04
 *   with sequential clip/transform card reveals (clean per-card vertical timeline bars on mobile)
 * - Technologies: staggered scale-wave grid entrance + crisp blue indicator dot reveal
 * - FAQ: sticky-left masked heading + horizontal rule-draw & left-glide row stagger
 */

export function initFlowSections({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile }) {
  const splits = []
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

  /* =========================================================================
   * 05 — Development Process
   * ========================================================================= */
  const processSection = document.querySelector('#process')
  if (processSection) {
    const header = processSection.querySelector('[data-anim="process-header"]')
    const eyebrow = processSection.querySelector('[data-anim="process-eyebrow"]')
    const heading = processSection.querySelector('[data-anim="process-heading"]')
    const sub = processSection.querySelector('[data-anim="process-sub"]')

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
          y: 12,
          opacity: 0,
          duration: 0.48,
          ease: EASE.cinematic,
        })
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
          0.1
        )
      }

      if (sub) {
        headerTl.from(
          sub,
          {
            y: 16,
            opacity: 0,
            duration: 0.58,
            ease: EASE.smooth,
          },
          0.26
        )
      }
    }

    const timelineWrap = processSection.querySelector('[data-anim="process-timeline"]')
    const line = processSection.querySelector('[data-anim="process-line"]')
    const nodes = gsap.utils.toArray(processSection.querySelectorAll('[data-anim="process-node"]'))
    const cards = gsap.utils.toArray(processSection.querySelectorAll('[data-anim="process-card"]'))
    const steps = gsap.utils.toArray(processSection.querySelectorAll('[data-anim="process-step"]'))

    if (timelineWrap && cards.length > 0) {
      if (!isMobile) {
        // Desktop: horizontal timeline track draws progressively with scroll,
        // lighting up stage nodes & numbers (01 -> 04) and unclipping each card in sequence.
        const processTl = gsap.timeline({
          scrollTrigger: {
            trigger: timelineWrap,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.6,
          },
        })

        if (line) {
          processTl.fromTo(
            line,
            { scaleX: 0 },
            { scaleX: 1, duration: 1, ease: 'none' },
            0
          )
        }

        cards.forEach((card, index) => {
          const at = index * 0.22
          const node = nodes[index]
          const step = steps[index]
          const icon = card.querySelector('[data-anim="process-icon"]')

          if (node) {
            processTl.fromTo(
              node,
              {
                scale: 0.45,
                backgroundColor: '#FFFFFF',
                borderColor: '#EAEAEA',
              },
              {
                scale: 1,
                backgroundColor: '#1647FF',
                borderColor: '#1647FF',
                duration: 0.16,
                ease: EASE.expo,
              },
              at
            )
          }

          processTl.fromTo(
            card,
            {
              clipPath: 'inset(0% 0% 18% 0% round 16px)',
              y: 22,
              opacity: 0,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              y: 0,
              opacity: 1,
              duration: 0.28,
              ease: EASE.cinematic,
            },
            at + 0.03
          )

          if (step) {
            processTl.fromTo(
              step,
              {
                color: '#C7C7C7',
                scale: 0.9,
              },
              {
                color: '#1647FF',
                scale: 1,
                duration: 0.2,
                ease: EASE.cinematic,
              },
              at + 0.06
            )
          }

          if (icon) {
            processTl.fromTo(
              icon,
              {
                scale: 0.72,
                y: 12,
                opacity: 0,
              },
              {
                scale: 1,
                y: 0,
                opacity: 1,
                duration: 0.24,
                ease: EASE.expo,
              },
              at + 0.08
            )
          }
        })
      } else {
        // Mobile: clean, lightweight sequential reveal with vertical blue accent bar
        cards.forEach((card) => {
          const mobileBar = card.querySelector('[data-anim="process-mobile-bar"]')
          const step = card.querySelector('[data-anim="process-step"]')
          const icon = card.querySelector('[data-anim="process-icon"]')

          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          })

          cardTl.from(card, {
            y: 20,
            opacity: 0,
            duration: 0.56,
            ease: EASE.cinematic,
            clearProps: 'transform',
          })

          if (mobileBar) {
            cardTl.from(
              mobileBar,
              {
                scaleY: 0,
                duration: 0.48,
                ease: EASE.expo,
              },
              0.08
            )
          }

          if (step) {
            cardTl.fromTo(
              step,
              { color: '#777777', scale: 0.92 },
              {
                color: '#1647FF',
                scale: 1,
                duration: 0.42,
                ease: EASE.cinematic,
                clearProps: 'transform',
              },
              0.12
            )
          }

          if (icon) {
            cardTl.from(
              icon,
              {
                scale: 0.78,
                y: 10,
                opacity: 0,
                duration: 0.48,
                ease: EASE.expo,
                clearProps: 'transform',
              },
              0.14
            )
          }
        })
      }
    }
  }

  /* =========================================================================
   * 06 — Technologies
   * ========================================================================= */
  const techSection = document.querySelector('#technologies')
  if (techSection) {
    const header = techSection.querySelector('[data-anim="tech-header"]')
    const eyebrow = techSection.querySelector('[data-anim="tech-eyebrow"]')
    const heading = techSection.querySelector('[data-anim="tech-heading"]')
    const sub = techSection.querySelector('[data-anim="tech-sub"]')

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
          y: 12,
          opacity: 0,
          duration: 0.46,
          ease: EASE.cinematic,
        })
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
            duration: 0.7,
            stagger: 0.08,
            ease: EASE.cinematic,
          },
          0.1
        )
      }

      if (sub) {
        headerTl.from(
          sub,
          {
            x: isMobile ? 0 : 20,
            y: isMobile ? 14 : 0,
            opacity: 0,
            duration: 0.6,
            ease: EASE.cinematic,
          },
          0.2
        )
      }
    }

    const techGrid = techSection.querySelector('[data-anim="tech-grid"]')
    const techCards = gsap.utils.toArray(techSection.querySelectorAll('[data-anim="tech-card"]'))
    const techIcons = gsap.utils.toArray(
      techSection.querySelectorAll('[data-anim="tech-icon"], [data-anim="tech-dot"]')
    )

    if (techGrid && techCards.length > 0) {
      const waveTl = gsap.timeline({
        scrollTrigger: {
          trigger: techGrid,
          start: isMobile ? 'top 88%' : 'top 82%',
          toggleActions: 'play none none none',
        },
      })

      waveTl.from(techCards, {
        scale: 0.92,
        opacity: 0,
        y: isMobile ? 14 : 18,
        duration: isMobile ? 0.52 : 0.6,
        ease: EASE.cinematic,
        stagger: {
          amount: isMobile ? 0.35 : 0.45,
          from: 'start',
        },
        clearProps: 'transform',
      })

      if (techIcons.length > 0) {
        waveTl.from(
          techIcons,
          {
            scale: 0.72,
            y: 10,
            opacity: 0,
            duration: 0.48,
            ease: EASE.expo,
            stagger: {
              amount: isMobile ? 0.35 : 0.45,
              from: 'start',
            },
            clearProps: 'transform',
          },
          0.12
        )
      }
    }
  }

  /* =========================================================================
   * 07 — FAQ
   * ========================================================================= */
  const faqSection = document.querySelector('#faq')
  if (faqSection) {
    const header = faqSection.querySelector('[data-anim="faq-header"]')
    const eyebrow = faqSection.querySelector('[data-anim="faq-eyebrow"]')
    const heading = faqSection.querySelector('[data-anim="faq-heading"]')
    const sub = faqSection.querySelector('[data-anim="faq-sub"]')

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
          y: 12,
          opacity: 0,
          duration: 0.46,
          ease: EASE.cinematic,
        })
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
            duration: 0.7,
            stagger: 0.08,
            ease: EASE.cinematic,
          },
          0.08
        )
      }

      if (sub) {
        headerTl.from(
          sub,
          {
            y: 14,
            opacity: 0,
            duration: 0.56,
            ease: EASE.smooth,
          },
          0.22
        )
      }
    }

    const faqList = faqSection.querySelector('[data-anim="faq-list"]')
    const rules = gsap.utils.toArray(faqSection.querySelectorAll('[data-anim="faq-rule"]'))
    const rows = gsap.utils.toArray(faqSection.querySelectorAll('[data-anim="faq-row"]'))

    if (faqList && rows.length > 0) {
      const faqTl = gsap.timeline({
        scrollTrigger: {
          trigger: faqList,
          start: isMobile ? 'top 88%' : 'top 82%',
          toggleActions: 'play none none none',
        },
      })

      if (rules.length > 0) {
        faqTl.from(
          rules,
          {
            scaleX: 0,
            duration: isMobile ? 0.5 : 0.65,
            ease: EASE.cinematic,
            stagger: 0.075,
          },
          0
        )
      }

      faqTl.from(
        rows,
        {
          x: isMobile ? -10 : -18,
          opacity: 0,
          duration: isMobile ? 0.5 : 0.6,
          ease: EASE.cinematic,
          stagger: 0.085,
          clearProps: 'transform',
        },
        0.06
      )
    }
  }

  return () => {
    splits.forEach((s) => {
      if (s && s.isSplit) s.revert()
    })
  }
}
