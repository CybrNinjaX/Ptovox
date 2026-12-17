import 'dotenv/config'
import express from 'express'
import multer from 'multer'
import pg from 'pg'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { mkdir, unlink } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const { Pool } = pg
const root = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.resolve(root, '../uploads')
await mkdir(uploadDir, { recursive: true })

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
pool.on('error', error => console.error('PostgreSQL pool error:', error.message))
const app = express()
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, done) => done(null, uploadDir),
    filename: (_req, file, done) => done(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 250) * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, done) => {
    const allowed = file.fieldname === 'model'
      ? /\.(glb|gltf|fbx|obj|stl|blend)$/i.test(file.originalname)
      : /\.(png|jpe?g|webp)$/i.test(file.originalname)
    done(allowed ? null : new Error('Unsupported file type.'), allowed)
  },
})

app.use(express.json())
app.use('/uploads', express.static(uploadDir, { fallthrough: false, dotfiles: 'deny' }))
app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }) }
  catch { res.status(503).json({ status: 'error', database: 'unavailable' }) }
})

const publicModel = row => ({
  id: String(row.id), name: row.title, category: row.category || '3D MODEL',
  type: row.metadata?.type || '3D asset', description: row.description || '',
  format: row.format, fileName: row.metadata?.fileName || path.basename(row.file_url),
  fileUrl: row.file_url, preview: row.preview_url || '', fileSize: row.file_size,
  createdAt: row.created_at, downloadCount: row.download_count || 0,
})

app.get('/api/models', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM models WHERE is_published = TRUE ORDER BY created_at DESC')
    res.json(rows.map(publicModel))
  } catch (error) { next(error) }
})

app.get('/api/models/:id', async (req, res, next) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid model ID.' })
  }
  try {
    const { rows } = await pool.query('SELECT * FROM models WHERE id=$1 AND is_published=TRUE', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Model not found.' })
    res.json(publicModel(rows[0]))
  } catch (error) { next(error) }
})

app.post('/api/models', upload.fields([{ name: 'model', maxCount: 1 }, { name: 'preview', maxCount: 1 }]), async (req, res, next) => {
  try {
    const file = req.files?.model?.[0]
    if (!file) return res.status(400).json({ error: 'A 3D model file is required.' })
    const preview = req.files?.preview?.[0]
    const { name, category, type, description } = req.body
    if (!name?.trim()) return res.status(400).json({ error: 'Model name is required.' })
    const { rows } = await pool.query(
      `INSERT INTO models(title,description,format,file_size,preview_url,file_url,category,is_published,metadata)
       VALUES($1,$2,$3,$4,$5,$6,$7,TRUE,$8::jsonb) RETURNING *`,
      [name.trim(), description || '', path.extname(file.originalname).slice(1).toLowerCase(), file.size, preview ? `/uploads/${preview.filename}` : null, `/uploads/${file.filename}`, category?.trim() || '3D MODEL', JSON.stringify({ type: type || '3D asset', fileName: file.originalname })],
    )
    res.status(201).json(publicModel(rows[0]))
  } catch (error) { next(error) }
})

app.put('/api/models/:id', upload.fields([{ name: 'model', maxCount: 1 }, { name: 'preview', maxCount: 1 }]), async (req, res, next) => {
  try {
    const old = await pool.query('SELECT * FROM models WHERE id=$1', [req.params.id])
    if (!old.rowCount) return res.status(404).json({ error: 'Model not found.' })
    const current = old.rows[0]
    const file = req.files?.model?.[0]
    const preview = req.files?.preview?.[0]
    const { name, category, type, description } = req.body
    const { rows } = await pool.query(
      `UPDATE models SET title=$1,category=$2,description=$3,format=$4,file_size=$5,file_url=$6,preview_url=$7,metadata=COALESCE(metadata,'{}'::jsonb) || $8::jsonb,updated_at=NOW() WHERE id=$9 RETURNING *`,
      [name?.trim() || current.title, category?.trim() || current.category, description ?? current.description, file ? path.extname(file.originalname).slice(1).toLowerCase() : current.format, file?.size ?? current.file_size, file ? `/uploads/${file.filename}` : current.file_url, preview ? `/uploads/${preview.filename}` : current.preview_url, JSON.stringify({ type: type || current.metadata?.type || '3D asset', ...(file ? { fileName: file.originalname } : {}) }), req.params.id],
    )
    res.json(publicModel(rows[0]))
  } catch (error) { next(error) }
})

app.delete('/api/models/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query('DELETE FROM models WHERE id=$1 RETURNING file_url,preview_url', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Model not found.' })
    for (const url of [rows[0].file_url, rows[0].preview_url]) {
      if (url?.startsWith('/uploads/')) await unlink(path.join(uploadDir, path.basename(url))).catch(() => {})
    }
    res.status(204).end()
  } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  const status = error instanceof multer.MulterError ? 400 : error.code?.startsWith('28') || error.code?.startsWith('08') ? 503 : 500
  console.error('API request failed:', error.message)
  res.status(status).json({ error: status === 503 ? 'Database connection failed. Check DATABASE_URL, PostgreSQL remote access, and firewall rules.' : error.message || 'Server error.' })
})

const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log(`Ptovox API listening on http://localhost:${port}; database: ${process.env.DATABASE_URL ? 'configured' : 'DATABASE_URL is missing'}`))
