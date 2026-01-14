/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import prisma from './prisma.js'
import authRoutes from './routes/auth.js'
import bookRoutes from './routes/books.js'
import borrowingRoutes from './routes/borrowings.js'
import categoryRoutes from './routes/categories.js'
import adminRoutes from './routes/admin.js'
import userRoutes from './routes/users.js'
import reservationRoutes from './routes/reservations.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env only in dev
if (process.env.NODE_ENV !== 'production') {
  dotenv.config()
}

console.log('Server starting...')
console.log('NODE_ENV:', process.env.NODE_ENV)
console.log('DATABASE_URL present:', !!process.env.DATABASE_URL)
if (process.env.DATABASE_URL) {
  console.log('DATABASE_URL length:', process.env.DATABASE_URL.length)
  console.log('DATABASE_URL start:', process.env.DATABASE_URL.substring(0, 10) + '...')
}

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/books', bookRoutes)
app.use('/api/borrowings', borrowingRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/users', userRoutes)
app.use('/api/reservations', reservationRoutes)

app.get('/api/health/db', async (req: Request, res: Response) => {
  const raw = process.env.DATABASE_URL
  const trimmed = raw?.trim()
  const hasQuotes = !!trimmed && (/^['"]/u.test(trimmed) || /['"]$/u.test(trimmed))

  let sanitized: string | undefined
  if (trimmed) {
    const prefixMatch = trimmed.match(/^DATABASE_URL\s*=\s*(.*)$/i)
    sanitized = (prefixMatch?.[1] ?? trimmed).trim().replace(/^['\"]+|['\"]+$/g, '').trim()
    sanitized = sanitized.replace(/[\r\n\t\s]+/g, '')
    if (sanitized.startsWith('postgres://')) sanitized = `postgresql://${sanitized.slice('postgres://'.length)}`
  }

  const urlInfo: any = {
    hasDatabaseUrl: !!raw,
    hasQuotes,
    startsWithPostgres: !!sanitized && (sanitized.startsWith('postgresql://') || sanitized.startsWith('mysql://')),
  }

  if (sanitized) {
    try {
      const u = new URL(sanitized)
      urlInfo.protocol = u.protocol
      urlInfo.hostname = u.hostname
      urlInfo.port = u.port || undefined
      urlInfo.pathname = u.pathname
      urlInfo.searchParams = Array.from(u.searchParams.keys())
    } catch {
      urlInfo.urlParseError = true
    }
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    res.status(200).json({
      success: true,
      db: { ok: true },
      url: urlInfo,
    })
  } catch (e: any) {
    res.status(500).json({
      success: false,
      db: {
        ok: false,
        name: e?.name,
        code: e?.code,
        clientVersion: e?.clientVersion,
        message: typeof e?.message === 'string' ? e.message.slice(0, 300) : undefined,
      },
      url: urlInfo,
    })
  }
})

app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'ok',
  })
})

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
