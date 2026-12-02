/**
 * Projects Showcase Motion Module — Djamel Eddine Portfolio
 * - Desktop (>= 1024px): Pinned horizontal scroll showcase with intuitive console bar
 *   (active counter, live GPU progress rail, clickable 01/02/03 jump pills),
 *   containerAnimation clip-path reveals, scrubbed frame scale (1.08 -> 1.0),
 *   and staggered metadata entrances.
 * - Mobile / Tablet (< 1024px): Spacious vertical stack (zero pinning) with
 *   per-card clip-path reveals, subtle scrubbed frame scale (1.05 -> 1.0),
 *   and staggered metadata entrances.
 * - Reduced Motion: Static HTML renders unclipped vertical stack cleanly.
 */

export function initProjects({ gsap, ScrollTrigger, SplitText, EASE, splitText, isMobile }) {
  const section = document.getElementById('projects')
  if (!section || !gsap || !ScrollTrigger) return

  if (typeof section._djamelProjectsCleanup === 'function') {
    section._djamelProjectsCleanup()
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

  // 1. Section Header Reveal (blue rule draw + masked SplitText heading)
  const header = section.querySelector('[data-anim="projects-header"]')
  const rule = section.querySelector('[data-anim="projects-rule"]')
  const eyebrow = section.querySelector('[data-anim="projects-eyebrow"]')
  const heading = section.querySelector('[data-anim="projects-heading"]')
  const subcopy = section.querySelector('[data-anim="projects-subcopy"]')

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
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: ease.smooth,
      }, 0.4)
    }
  }

  // 2. Showcase Elements
  const stage = section.querySelector('[data-anim="projects-stage"]')
  const navBar = section.querySelector('[data-anim="projects-nav-bar"]')
  const counterCurrent = section.querySelector('[data-anim="projects-counter-current"]')
  const activeLabel = section.querySelector('[data-anim="projects-active-label"]')
  const progressFill = section.querySelector('[data-anim="projects-progress-fill"]')
  const jumpButtons = Array.from(section.querySelectorAll('[data-anim="projects-jump-btn"]'))
  const viewport = section.querySelector('[data-anim="projects-viewport"]')
  const track = section.querySelector('[data-anim="projects-track"]')
  const cards = Array.from(section.querySelectorAll('[data-anim="project-card"]'))

  const getCardMetaTargets = (card) =>
    [
      card.querySelector('[data-anim="project-badges"]'),
      card.querySelector('[data-anim="project-title"]'),
      card.querySelector('[data-anim="project-desc"]'),
      card.querySelector('[data-anim="project-tech-block"]'),
      card.querySelector('[data-anim="project-cta"]'),
    ].filter(Boolean)

  // Measure horizontal stage fit before committing to desktop pin
  const siteHeader = document.getElementById('site-header')
  const getHeaderHeight = () =>
    siteHeader ? Math.ceil(siteHeader.getBoundingClientRect().height) : 132

  let useDesktopHorizontal = false

  if (!isMobile && stage && viewport && track && cards.length > 1 && window.innerHeight >= 640) {
    if (navBar) {
      gsap.set(navBar, { display: 'flex' })
    }
    gsap.set(viewport, { overflow: 'hidden' })
    gsap.set(track, {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'nowrap',
      width: '100%',
      gap: '32px',
      alignItems: 'stretch',
    })
    gsap.set(cards, {
      flex: '0 0 92%',
      width: '92%',
    })

    const headerHeight = getHeaderHeight()
    const stageHeight = Math.ceil(stage.getBoundingClientRect().height)

    if (stageHeight + headerHeight + 24 <= window.innerHeight) {
      useDesktopHorizontal = true
    } else {
      // Revert cleanly to vertical stack if viewport is too short for unclipped pinning
      gsap.set([navBar, viewport, track, ...cards].filter(Boolean), {
        clearProps: 'display,overflow,flexDirection,flexWrap,width,gap,alignItems,flex',
      })
    }
  }

  if (useDesktopHorizontal) {
    // =========================================================================
    // DESKTOP (>= 1024px & sufficient height): Pinned Horizontal Scroll Showcase
    // =========================================================================
    const getPinTopOffset = () => {
      const headerHeight = getHeaderHeight()
      const stageHeight = stage.getBoundingClientRect().height
      const available = window.innerHeight - headerHeight
      if (available > stageHeight + 48) {
        return Math.round(headerHeight + Math.min(48, (available - stageHeight) / 2))
      }
      return headerHeight + 12
    }

    const getScrollDistance = () =>
      Math.max(0, track.scrollWidth - viewport.clientWidth)

    // Keep vertical scroll length comfortable across 3–5+ projects (~720–860px per transition)
    const getPinScrollEnd = () => {
      const distance = getScrollDistance()
      const transitions = Math.max(1, cards.length - 1)
      const targetPerSlide = Math.min(distance * 0.85, transitions * 860)
      return Math.max(600, Math.round(targetPerSlide))
    }

    const setProgressScale = progressFill
      ? gsap.quickSetter(progressFill, 'scaleX')
      : null

    let currentActiveIndex = -1

    const updateNavState = (progress) => {
      const clamped = Math.min(1, Math.max(0, progress))
      const total = cards.length

      // Progress rail starts at 1/N on Project 01 and fills cleanly to 1.0 on final project
      if (setProgressScale) {
        const barScale = (1 + clamped * (total - 1)) / total
        setProgressScale(barScale)
      }

      const activeIdx = Math.min(
        total - 1,
        Math.max(0, Math.round(clamped * (total - 1)))
      )

      if (activeIdx === currentActiveIndex) return
      currentActiveIndex = activeIdx

      if (counterCurrent) {
        counterCurrent.textContent = String(activeIdx + 1).padStart(2, '0')
      }

      if (activeLabel) {
        activeLabel.textContent =
          cards[activeIdx]?.dataset.projectName ||
          cards[activeIdx]?.dataset.projectCategory ||
          'Showcase'
      }

      jumpButtons.forEach((btn, idx) => {
        const isActive = idx === activeIdx
        btn.setAttribute('data-active', String(isActive))
        btn.setAttribute('aria-pressed', String(isActive))
        btn.classList.toggle('bg-[#1647FF]', isActive)
        btn.classList.toggle('border-[#1647FF]', isActive)
        btn.classList.toggle('text-white', isActive)
        btn.classList.toggle('bg-[#FAFAFA]', !isActive)
        btn.classList.toggle('border-[#EAEAEA]', !isActive)
        btn.classList.toggle('text-[#101010]', !isActive)
      })
    }

    updateNavState(0)

    // Card 01 entrance (visible immediately upon entering stage, ordered before pin)
    const firstCard = cards[0]
    if (firstCard) {
      const firstFrame = firstCard.querySelector('[data-anim="project-frame"]')
      const firstMedia = firstCard.querySelector('[data-anim="project-media"]')
      const firstMeta = getCardMetaTargets(firstCard)

      const firstTl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 78%',
          toggleActions: 'play none none none',
        },
      })

      if (navBar) {
        firstTl.from(
          navBar,
          { y: 12, opacity: 0, duration: 0.48, ease: ease.smooth },
          0
        )
      }

      if (firstFrame) {
        firstTl.fromTo(
          firstFrame,
          { clipPath: 'inset(0% 100% 0% 0% round 16px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.92,
            ease: ease.expo,
          },
          0.08
        )
      }

      if (firstMeta.length > 0) {
        firstTl.from(
          firstMeta,
          {
            y: 22,
            opacity: 0,
            duration: 0.6,
            stagger: 0.065,
            ease: ease.cinematic,
          },
          0.22
        )
      }

      // Scroll-progress scale on Card 01 frame visual as stage arrives
      if (firstMedia) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: stage,
              start: 'top 95%',
              end: () => `top top+=${getPinTopOffset()}`,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(firstMedia, { scale: 1.08 }, { scale: 1, ease: 'none' })
      }
    }

    // Master horizontal scroll timeline (ease: 'none' required for containerAnimation)
    const horizontalTween = gsap
      .timeline({
        scrollTrigger: {
          id: 'projects-horizontal',
          trigger: stage,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: () => `top top+=${getPinTopOffset()}`,
          end: () => `+=${getPinScrollEnd()}`,
          onUpdate: (self) => updateNavState(self.progress),
        },
      })
      .to(track, {
        x: () => -getScrollDistance(),
        ease: 'none',
      })

    // Intuitive clickable 01 / 02 / 03 index buttons
    jumpButtons.forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const targetIdx = Number(btn.dataset.projectIndex || 0)
          const st = horizontalTween.scrollTrigger
          if (!st) return
          const ratio = cards.length > 1 ? targetIdx / (cards.length - 1) : 0
          const targetY = Math.round(st.start + (st.end - st.start) * ratio)

          if (typeof window.djamelScrollTo === 'function') {
            window.djamelScrollTo(targetY)
          } else {
            window.scrollTo({ top: targetY, behavior: 'smooth' })
          }
        },
        { signal: controller.signal }
      )
    })

    // Cards 02 & 03 choreography driven via containerAnimation
    cards.slice(1).forEach((card) => {
      const frame = card.querySelector('[data-anim="project-frame"]')
      const media = card.querySelector('[data-anim="project-media"]')
      const metaTargets = getCardMetaTargets(card)

      if (frame) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontalTween,
              start: 'left 94%',
              end: 'left 48%',
              scrub: 0.5,
            },
          })
          .fromTo(
            frame,
            {
              clipPath: 'inset(6% 26% 6% 0% round 16px)',
              opacity: 0.35,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              opacity: 1,
              ease: ease.cinematic,
            }
          )
      }

      if (media) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontalTween,
              start: 'left 98%',
              end: 'left 42%',
              scrub: 0.6,
            },
          })
          .fromTo(media, { scale: 1.08 }, { scale: 1, ease: 'none' })
      }

      if (metaTargets.length > 0) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontalTween,
              start: 'left 78%',
              toggleActions: 'play none none none',
            },
          })
          .from(metaTargets, {
            y: 24,
            opacity: 0,
            duration: 0.58,
            stagger: 0.065,
            ease: ease.cinematic,
          })
      }
    })
  } else if (cards.length > 0) {
    // =========================================================================
    // MOBILE / TABLET (< 1024px): Clean Vertical Stack (No Horizontal Pinning)
    // =========================================================================
    cards.forEach((card) => {
      const frame = card.querySelector('[data-anim="project-frame"]')
      const media = card.querySelector('[data-anim="project-media"]')
      const metaTargets = getCardMetaTargets(card)

      if (frame) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          })
          .fromTo(
            frame,
            {
              clipPath: 'inset(8% 0% 8% 0% round 16px)',
              opacity: 0,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              opacity: 1,
              duration: 0.78,
              ease: ease.cinematic,
            }
          )
      }

      if (media) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'center 48%',
              scrub: 0.5,
            },
          })
          .fromTo(media, { scale: 1.05 }, { scale: 1, ease: 'none' })
      }

      if (metaTargets.length > 0) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          })
          .from(metaTargets, {
            y: 20,
            opacity: 0,
            duration: 0.55,
            stagger: 0.055,
            ease: ease.smooth,
          })
      }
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
    delete section._djamelProjectsCleanup
  }

  section._djamelProjectsCleanup = cleanup
  return cleanup
}
