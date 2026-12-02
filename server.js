import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { siteData } from './data/siteData.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.disable('x-powered-by')

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const vendorStaticOptions = {
  maxAge: process.env.NODE_ENV === 'production' ? '30d' : 0,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.mjs')) {
      res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
    } else if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=utf-8')
    }
  },
}

app.use(
  '/vendor/gsap',
  express.static(path.join(__dirname, 'node_modules/gsap'), vendorStaticOptions)
)
app.use(
  '/vendor/lenis',
  express.static(path.join(__dirname, 'node_modules/lenis/dist'), vendorStaticOptions)
)
app.use('/vendor', (req, res) => {
  res.status(404).type('text/plain').send('Vendor asset not found')
})

app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
  })
)

app.get('/', (req, res) => {
  res.render('index', {
    site: siteData,
    currentYear: new Date().getFullYear(),
  })
})

app.post('/api/contact', (req, res) => {
  const { name, email, service, message } = req.body || {}
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'Please complete your name, email, and project details.',
    })
  }

  return res.json({
    ok: true,
    mailto: `mailto:${siteData.contact.email}?subject=${encodeURIComponent(
      `Project Inquiry (${service || 'General'}) — ${name.trim()}`
    )}&body=${encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nService: ${
        service || 'Not specified'
      }\n\n${message.trim()}`
    )}`,
  })
})

app.use((req, res) => {
  res.status(404).redirect('/')
})

app.listen(PORT, () => {
  console.log(`Djamel Eddine portfolio server running at http://localhost:${PORT}`)
})
