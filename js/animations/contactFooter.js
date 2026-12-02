/**
 * Contact & Footer Finale Motion
 * - Framing transition from white FAQ into full-bleed royal blue (#1647FF) Contact stage
 *   using GPU-only clipPath & subtle scale scrub
 * - Masked SplitText (lines/words) reveal for Contact CTA headline
 * - Crisp stagger for WhatsApp/Email contact cards & CTAs + upward glide for white inquiry form
 * - Architectural transition into obsidian (#101010) Footer with top blue rule draw,
 *   masked DJAMEL brand lockup, staggered navigation & contact columns, and Back-to-Top button
 */

export function initContactFooter({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile }) {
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

  /* =========================================================================
   * 08 — Contact Section Finale
   * ========================================================================= */
  const contactSection = document.querySelector('#contact')
  if (contactSection) {
    const stage = contactSection.querySelector('[data-anim="contact-stage"]')

    // 1. Minimal clip/scale framing transition from white FAQ into full #1647FF blue
    if (stage) {
      const stageTl = gsap.timeline({
        scrollTrigger: {
          trigger: contactSection,
          start: 'top 92%',
          end: isMobile ? 'top 44%' : 'top 26%',
          scrub: isMobile ? 0.35 : 0.65,
        },
      })

      stageTl.fromTo(
        stage,
        {
          clipPath: isMobile
            ? 'inset(2% 2.5% 0% 2.5% round 22px)'
            : 'inset(3% 3.5% 0% 3.5% round 32px)',
          scale: isMobile ? 0.985 : 0.975,
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          scale: 1,
          ease: 'none',
        }
      )
    }

    // 2. Left column: eyebrow + SplitText CTA headline + lead + WhatsApp & Email cards
    const leftCol = contactSection.querySelector('[data-anim="contact-left"]')
    const eyebrow = contactSection.querySelector('[data-anim="contact-eyebrow"]')
    const heading = contactSection.querySelector('[data-anim="contact-heading"]')
    const lead = contactSection.querySelector('[data-anim="contact-lead"]')
    const cards = gsap.utils.toArray(contactSection.querySelectorAll('[data-anim="contact-card"]'))
    const contactIcons = gsap.utils.toArray(
      contactSection.querySelectorAll('[data-anim="contact-icon"]')
    )
    const ctas = gsap.utils.toArray(contactSection.querySelectorAll('[data-anim="contact-cta"]'))

    if (leftCol) {
      const leftTl = gsap.timeline({
        scrollTrigger: {
          trigger: leftCol,
          start: isMobile ? 'top 86%' : 'top 78%',
          toggleActions: 'play none none none',
        },
      })

      if (eyebrow) {
        leftTl.from(eyebrow, {
          y: 12,
          opacity: 0,
          duration: 0.45,
          ease: EASE.cinematic,
        })
      }

      if (heading) {
        const headingSplit = createSplit(heading, {
          type: 'lines,words',
          mask: 'lines',
        })
        const wordTargets = headingSplit?.words?.length
          ? headingSplit.words
          : headingSplit?.lines?.length
            ? headingSplit.lines
            : [heading]

        leftTl.from(
          wordTargets,
          {
            yPercent: 110,
            opacity: 0,
            duration: 0.72,
            stagger: 0.045,
            ease: EASE.cinematic,
          },
          0.08
        )
      }

      if (lead) {
        leftTl.from(
          lead,
          {
            y: 18,
            opacity: 0,
            duration: 0.58,
            ease: EASE.smooth,
          },
          0.26
        )
      }

      if (cards.length > 0) {
        leftTl.from(
          cards,
          {
            y: isMobile ? 18 : 26,
            scale: 0.97,
            opacity: 0,
            duration: 0.62,
            stagger: 0.12,
            ease: EASE.cinematic,
            clearProps: 'transform',
          },
          0.34
        )
      }

      if (contactIcons.length > 0) {
        leftTl.from(
          contactIcons,
          {
            scale: 0.74,
            y: 12,
            opacity: 0,
            duration: 0.52,
            stagger: 0.12,
            ease: EASE.expo,
            clearProps: 'transform',
          },
          0.42
        )
      }

      if (ctas.length > 0) {
        leftTl.from(
          ctas,
          {
            y: 10,
            opacity: 0,
            duration: 0.42,
            stagger: 0.07,
            ease: EASE.smooth,
            clearProps: 'transform',
          },
          0.52
        )
      }
    }

    // 3. Right column: white inquiry form card glides up with subtle elevation/opacity
    const formCard = contactSection.querySelector('[data-anim="contact-form-card"]')
    const formGroups = gsap.utils.toArray(
      contactSection.querySelectorAll('[data-anim="contact-form-group"]')
    )

    if (formCard) {
      const formTl = gsap.timeline({
        scrollTrigger: {
          trigger: formCard,
          start: isMobile ? 'top 88%' : 'top 80%',
          toggleActions: 'play none none none',
        },
      })

      formTl.from(formCard, {
        y: isMobile ? 28 : 48,
        scale: 0.97,
        opacity: 0,
        duration: isMobile ? 0.68 : 0.85,
        ease: EASE.cinematic,
        clearProps: 'transform',
      })

      if (formGroups.length > 0) {
        formTl.from(
          formGroups,
          {
            y: 12,
            opacity: 0,
            duration: 0.46,
            stagger: 0.055,
            ease: EASE.smooth,
            clearProps: 'transform',
          },
          0.22
        )
      }
    }
  }

  /* =========================================================================
   * Footer Finale Transition
   * ========================================================================= */
  const footer = document.querySelector('[data-anim="footer"]')
  if (footer) {
    const topRule = footer.querySelector('[data-anim="footer-top-rule"]')
    const logo = footer.querySelector('[data-anim="footer-logo"]')
    const tagline = footer.querySelector('[data-anim="footer-tagline"]')
    const colLabels = gsap.utils.toArray(footer.querySelectorAll('[data-anim="footer-col-label"]'))
    const navLinks = gsap.utils.toArray(footer.querySelectorAll('[data-anim="footer-nav-link"]'))
    const contactLinks = gsap.utils.toArray(
      footer.querySelectorAll('[data-anim="footer-contact-link"]')
    )
    const topBtn = footer.querySelector('[data-anim="footer-top-btn"]')
    const topArrow = footer.querySelector('[data-anim="footer-top-arrow"]')
    const bottomRule = footer.querySelector('[data-anim="footer-bottom-rule"]')
    const meta = footer.querySelector('[data-anim="footer-meta"]')

    // Trigger generously early ('top 95%') so footer always completes before max scroll
    const footerTl = gsap.timeline({
      scrollTrigger: {
        trigger: footer,
        start: 'top 95%',
        toggleActions: 'play none none none',
      },
    })

    if (topRule) {
      footerTl.from(
        topRule,
        {
          scaleX: 0,
          duration: 0.85,
          ease: EASE.expo,
        },
        0
      )
    }

    if (logo) {
      footerTl.from(
        logo,
        {
          yPercent: 110,
          opacity: 0,
          duration: 0.65,
          ease: EASE.cinematic,
          clearProps: 'transform',
        },
        0.1
      )
    }

    if (tagline) {
      footerTl.from(
        tagline,
        {
          y: 14,
          opacity: 0,
          duration: 0.52,
          ease: EASE.smooth,
        },
        0.22
      )
    }

    if (colLabels.length > 0) {
      footerTl.from(
        colLabels,
        {
          y: 10,
          opacity: 0,
          duration: 0.42,
          stagger: 0.08,
          ease: EASE.smooth,
        },
        0.18
      )
    }

    if (navLinks.length > 0) {
      footerTl.from(
        navLinks,
        {
          y: 12,
          opacity: 0,
          duration: 0.45,
          stagger: 0.045,
          ease: EASE.cinematic,
          clearProps: 'transform',
        },
        0.26
      )
    }

    if (contactLinks.length > 0) {
      footerTl.from(
        contactLinks,
        {
          y: 12,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: EASE.cinematic,
          clearProps: 'transform',
        },
        0.32
      )
    }

    if (topBtn) {
      footerTl.from(
        topBtn,
        {
          y: 14,
          scale: 0.94,
          opacity: 0,
          duration: 0.5,
          ease: EASE.cinematic,
          clearProps: 'transform',
        },
        0.36
      )

      if (!isMobile && topArrow && window.matchMedia('(hover: hover)').matches) {
        const onEnter = () => {
          gsap.to(topArrow, {
            y: -3,
            duration: 0.28,
            ease: EASE.expo,
          })
        }
        const onLeave = () => {
          gsap.to(topArrow, {
            y: 0,
            duration: 0.3,
            ease: EASE.smooth,
          })
        }
        topBtn.addEventListener('mouseenter', onEnter)
        topBtn.addEventListener('mouseleave', onLeave)
        cleanups.push(() => {
          topBtn.removeEventListener('mouseenter', onEnter)
          topBtn.removeEventListener('mouseleave', onLeave)
        })
      }
    }

    if (bottomRule) {
      footerTl.from(
        bottomRule,
        {
          scaleX: 0,
          duration: 0.72,
          ease: EASE.cinematic,
        },
        0.42
      )
    }

    if (meta) {
      footerTl.from(
        meta,
        {
          y: 10,
          opacity: 0,
          duration: 0.45,
          ease: EASE.smooth,
        },
        0.52
      )
    }
  }

  return () => {
    cleanups.forEach((fn) => fn())
    splits.forEach((s) => {
      if (s && s.isSplit) s.revert()
    })
  }
}
