import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ejs from 'ejs'
import { siteData } from '../data/siteData.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true })
  const entries = await fs.readdir(src, { withFileTypes: true })
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath)
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath)
    }
  }
}

async function buildStatic() {
  // 1. Clean dist/
  await fs.rm(DIST, { recursive: true, force: true })
  await fs.mkdir(DIST, { recursive: true })

  // 2. Render views/index.ejs to static HTML
  const templatePath = path.join(ROOT, 'views', 'index.ejs')
  let html = await ejs.renderFile(templatePath, {
    site: siteData,
    currentYear: new Date().getFullYear(),
  })

  // 3. Rewrite root-relative asset/link paths (/...) to relative (./...) so GitHub Pages works on both root and /repo/ subpaths
  html = html.replace(/\b(href|src)="\/(?!\/)/g, '$1="./')

  await fs.writeFile(path.join(DIST, 'index.html'), html, 'utf8')

  // 5. Copy public/ assets (css, js, images, 3D icons, project screenshots)
  await copyDir(path.join(ROOT, 'public'), DIST)

  // 6. Copy GSAP ESM files & Lenis dist into dist/vendor/
  const gsapSrc = path.join(ROOT, 'node_modules', 'gsap')
  const gsapDest = path.join(DIST, 'vendor', 'gsap')
  await fs.mkdir(gsapDest, { recursive: true })
  const gsapEntries = await fs.readdir(gsapSrc, { withFileTypes: true })
  for (const entry of gsapEntries) {
    if (entry.isFile() && entry.name.endsWith('.js')) {
      await fs.copyFile(path.join(gsapSrc, entry.name), path.join(gsapDest, entry.name))
    }
  }
  await copyDir(path.join(gsapSrc, 'utils'), path.join(gsapDest, 'utils'))

  const lenisSrc = path.join(ROOT, 'node_modules', 'lenis', 'dist')
  const lenisDest = path.join(DIST, 'vendor', 'lenis')
  await fs.mkdir(lenisDest, { recursive: true })
  for (const file of ['lenis.mjs', 'lenis.css']) {
    await fs.copyFile(path.join(lenisSrc, file), path.join(lenisDest, file))
  }

  // 7. Add .nojekyll and preserve CNAME for GitHub Pages
  await fs.writeFile(path.join(DIST, '.nojekyll'), '', 'utf8')
  const cnamePath = path.join(ROOT, 'CNAME')
  try {
    await fs.copyFile(cnamePath, path.join(DIST, 'CNAME'))
  } catch {
    // No CNAME file present
  }

  console.log('Static HTML/CSS/JS build complete -> dist/')
}

buildStatic().catch((err) => {
  console.error('Static build failed:', err)
  process.exit(1)
})
