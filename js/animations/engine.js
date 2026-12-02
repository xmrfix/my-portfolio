import { gsap } from '../../vendor/gsap/index.js'
import { ScrollTrigger } from '../../vendor/gsap/ScrollTrigger.js'
import { SplitText } from '../../vendor/gsap/SplitText.js'
import Lenis from '../../vendor/lenis/lenis.mjs'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

if (typeof window !== 'undefined') {
  window.gsap = gsap
  window.ScrollTrigger = ScrollTrigger
}

export { gsap, ScrollTrigger, SplitText, Lenis }

export const EASE = {
  cinematic: 'power3.out',
  smooth: 'power2.out',
  expo: 'expo.out',
  inOut: 'power2.inOut',
}

export const BREAKPOINTS = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
}

const HEADER_BREATHING_ROOM = 16
const LENIS_KEYWORD_TARGETS = new Set([
  'top',
  'left',
  'start',
  'bottom',
  'right',
  'end',
  '#',
])
const trackedSplits = new Set()
let activeSmoothController = null

function getHeaderOffset() {
  if (typeof document === 'undefined') return -(84 + HEADER_BREATHING_ROOM)
  const header = document.getElementById('site-header')
  if (!header) return -(84 + HEADER_BREATHING_ROOM)

  let headerHeight = header.getBoundingClientRect().height
  const mobileNav = document.getElementById('mobile-nav')
  if (mobileNav && !mobileNav.classList.contains('hidden')) {
    headerHeight = Math.max(0, headerHeight - mobileNav.getBoundingClientRect().height)
  }

  return -(Math.ceil(headerHeight) + HEADER_BREATHING_ROOM)
}

function getRootScrollPaddingTop() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0
  const val = Number.parseFloat(
    window.getComputedStyle(document.documentElement).scrollPaddingTop
  )
  return Number.isNaN(val) ? 0 : val
}

function nativeScrollTo(target, options = {}) {
  if (typeof window === 'undefined') return

  if (target === 0 || target === '#top' || target === '#') {
    window.scrollTo({ top: 0, behavior: 'auto' })
    return
  }

  if (typeof target === 'number') {
    const offset = typeof options.offset === 'number' ? options.offset : 0
    window.scrollTo({ top: Math.max(0, target + offset), behavior: 'auto' })
    return
  }

  const el =
    typeof target === 'string'
      ? document.querySelector(target)
      : target instanceof Element
        ? target
        : null

  if (!el) return

  const offset =
    typeof options.offset === 'number' ? options.offset : getHeaderOffset()
  const top = el.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
}

export function initSmoothScroll() {
  if (typeof window === 'undefined') {
    return { lenis: null, destroy() {} }
  }

  if (activeSmoothController) {
    activeSmoothController.destroy()
    activeSmoothController = null
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) {
    window.djamelScrollTo = nativeScrollTo
    return { lenis: null, destroy() {} }
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 1,
    autoRaf: false,
  })
  window.djamelLenis = lenis

  const onScroll = () => {
    ScrollTrigger.update()
  }
  const onTick = (time) => {
    lenis.raf(time * 1000)
  }

  lenis.on('scroll', onScroll)
  gsap.ticker.add(onTick)
  gsap.ticker.lagSmoothing(0)

  window.djamelScrollTo = (target, options = {}) => {
    if (target === '#top' || target === '#') {
      lenis.scrollTo(0, {
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        ...options,
      })
      return
    }

    const isElementTarget =
      target instanceof Element ||
      (typeof target === 'string' && !LENIS_KEYWORD_TARGETS.has(target))

    const desiredOffset =
      typeof options.offset === 'number'
        ? options.offset
        : isElementTarget
          ? getHeaderOffset()
          : 0

    // Lenis subtracts html scroll-padding-top for element/selector targets;
    // compensate so Lenis never double-counts responsive CSS scroll-padding-top.
    const adjustedOffset = isElementTarget
      ? desiredOffset + getRootScrollPaddingTop()
      : desiredOffset

    lenis.scrollTo(target, {
      duration: typeof target === 'number' ? 1.0 : 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      ...options,
      offset: adjustedOffset,
    })
  }

  let destroyed = false
  const destroy = () => {
    if (destroyed) return
    destroyed = true
    gsap.ticker.remove(onTick)
    lenis.off('scroll', onScroll)
    lenis.destroy()
    if (activeSmoothController && activeSmoothController.lenis === lenis) {
      activeSmoothController = null
    }
    window.djamelScrollTo = nativeScrollTo
  }

  const controller = { lenis, destroy }
  activeSmoothController = controller
  return controller
}

export function splitText(target, options = {}) {
  const elements = gsap.utils
    .toArray(target)
    .filter((el) => el && el.nodeType === 1)

  if (elements.length === 0) {
    return {
      chars: [],
      words: [],
      lines: [],
      masks: [],
      elements: [],
      isSplit: false,
      revert() {},
      kill() {},
    }
  }

  const config = {
    aria: 'auto',
    ...options,
  }

  if (config.mask === true) {
    const typeStr = String(config.type || 'chars,words,lines')
    config.mask = typeStr.includes('lines')
      ? 'lines'
      : typeStr.includes('words')
        ? 'words'
        : 'chars'
  }

  const instance = SplitText.create(elements, config)
  trackedSplits.add(instance)

  const originalRevert = instance.revert.bind(instance)
  instance.revert = () => {
    trackedSplits.delete(instance)
    return originalRevert()
  }

  return instance
}

export function createProgressBar() {
  const bar = document.querySelector('[data-scroll-progress]')
  if (!bar) return null

  gsap.set(bar, {
    scaleX: 0,
    transformOrigin: 'left center',
  })

  return gsap.to(bar, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      start: 0,
      end: 'max',
      scrub: 0.15,
      invalidateOnRefresh: true,
    },
  })
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    trackedSplits.forEach((split) => {
      try {
        split.revert()
      } catch {
        // Ignore teardown errors during page unload
      }
    })
    trackedSplits.clear()
  })
}
