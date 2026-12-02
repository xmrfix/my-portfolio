import {
  gsap,
  ScrollTrigger,
  SplitText,
  EASE,
  BREAKPOINTS,
  initSmoothScroll,
  splitText,
  createProgressBar,
} from './engine.js'
import { initHero } from './hero.js'
import { initAbout } from './about.js'
import { initServices } from './services.js'
import { initProjects } from './projects.js'
import { initWhy } from './why.js'
import { initFlowSections } from './flowSections.js'
import { initContactFooter } from './contactFooter.js'

function waitForDomReady() {
  if (document.readyState !== 'loading') {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', resolve, { once: true })
  })
}

function waitForFontsWithFallback(timeoutMs = 600) {
  if (!document.fonts || !document.fonts.ready) {
    return Promise.resolve()
  }

  let timedOut = false
  const fontReady = document.fonts.ready.then(() => {
    if (timedOut) {
      ScrollTrigger.refresh()
    }
  })

  const fallback = new Promise((resolve) => {
    window.setTimeout(() => {
      timedOut = true
      resolve()
    }, timeoutMs)
  })

  return Promise.race([fontReady, fallback])
}

function runSection(name, initFn, ctx) {
  if (typeof initFn !== 'function') return null
  try {
    return initFn(ctx)
  } catch (err) {
    console.error(`[Djamel animations] Failed to initialize ${name}:`, err)
    return null
  }
}

function ensureReducedMotionVisible() {
  const animatedEls = document.querySelectorAll('[data-anim], .reveal')
  if (animatedEls.length > 0) {
    gsap.set(animatedEls, {
      clearProps: 'opacity,transform,clipPath,visibility',
    })
  }

  const progressBar = document.querySelector('[data-scroll-progress]')
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0 })
  }
}

function scheduleMediaRefreshes() {
  let timer = null
  const refresh = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)
  }

  if (document.readyState !== 'complete') {
    window.addEventListener('load', refresh, { once: true })
  }

  const pendingImages = []
  document.querySelectorAll('img').forEach((img) => {
    if (!img.complete) {
      img.addEventListener('load', refresh, { once: true })
      img.addEventListener('error', refresh, { once: true })
      pendingImages.push(img)
    }
  })

  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('load', refresh)
    pendingImages.forEach((img) => {
      img.removeEventListener('load', refresh)
      img.removeEventListener('error', refresh)
    })
  }
}

const WIDTH_RESIZE_THRESHOLD = 24
const WIDTH_RESIZE_DEBOUNCE_MS = 220

async function bootstrapAnimations() {
  await waitForDomReady()
  await waitForFontsWithFallback(600)

  const cleanupMediaRefreshes = scheduleMediaRefreshes()
  let lastWidth = window.innerWidth
  let resizeTimer = null
  let mm = null

  function mountMatchMedia(restoreScrollY = null) {
    const instance = gsap.matchMedia()
    let pendingScrollRestore = restoreScrollY

    instance.add(
      {
        isDesktop: BREAKPOINTS.desktop,
        isMobile: BREAKPOINTS.mobile,
        isReduced: BREAKPOINTS.reduced,
      },
      (context) => {
        const { isDesktop, isMobile, isReduced } = context.conditions
        lastWidth = window.innerWidth

        if (isReduced) {
          ensureReducedMotionVisible()
          initSmoothScroll()
          return
        }

        if (!isDesktop && !isMobile) {
          return
        }

        const smooth = initSmoothScroll()
        createProgressBar()

        const ctx = {
          gsap,
          ScrollTrigger,
          SplitText,
          EASE,
          splitText,
          isMobile: Boolean(isMobile),
        }

        const sectionCleanups = [
          runSection('hero', initHero, ctx),
          runSection('about', initAbout, ctx),
          runSection('services', initServices, ctx),
          runSection('projects', initProjects, ctx),
          runSection('why', initWhy, ctx),
          runSection('flowSections', initFlowSections, ctx),
          runSection('contactFooter', initContactFooter, ctx),
        ]

        const targetRestoreY = pendingScrollRestore
        pendingScrollRestore = null

        const rafId = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh()

          if (typeof targetRestoreY === 'number' && targetRestoreY > 0) {
            const maxScroll = Math.max(
              0,
              document.documentElement.scrollHeight - window.innerHeight
            )
            const clampedY = Math.min(targetRestoreY, maxScroll)

            if (smooth && smooth.lenis) {
              smooth.lenis.resize()
              smooth.lenis.scrollTo(clampedY, { immediate: true, force: true })
            } else {
              window.scrollTo({ top: clampedY, behavior: 'auto' })
            }
            ScrollTrigger.update()
          }
        })

        return () => {
          window.cancelAnimationFrame(rafId)
          sectionCleanups.forEach((cleanup) => {
            if (typeof cleanup === 'function') {
              try {
                cleanup()
              } catch {
                // Ignore section cleanup errors during breakpoint revert
              }
            }
          })
          if (smooth && typeof smooth.destroy === 'function') {
            smooth.destroy()
          }
        }
      }
    )

    return instance
  }

  mm = mountMatchMedia()

  const onWindowResize = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      const nextWidth = window.innerWidth
      if (Math.abs(nextWidth - lastWidth) < WIDTH_RESIZE_THRESHOLD) {
        return
      }
      lastWidth = nextWidth

      if (window.matchMedia(BREAKPOINTS.reduced).matches) {
        return
      }

      const savedScrollY = window.scrollY
      if (mm) {
        mm.revert()
      }
      mm = mountMatchMedia(savedScrollY)
    }, WIDTH_RESIZE_DEBOUNCE_MS)
  }

  window.addEventListener('resize', onWindowResize, { passive: true })

  document.documentElement.dataset.animReady = 'true'

  window.addEventListener('beforeunload', () => {
    window.clearTimeout(resizeTimer)
    window.removeEventListener('resize', onWindowResize)
    cleanupMediaRefreshes()
    if (mm) {
      mm.revert()
    }
  })
}

bootstrapAnimations()
