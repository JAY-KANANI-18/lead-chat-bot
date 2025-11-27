import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { router as chatRouter } from './api/chat.js'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

const app = express()
app.use(cors({ origin: '*'}))
app.use(express.json())

app.get('/', (req, res) => res.json({ ok: true, name: 'AI Lead Chatbot Node API' }))
app.use('/api', chatRouter)

// Serve the built widget from project root /public
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const publicDir = path.resolve(__dirname, '../..', 'public')
app.use(express.static(publicDir))
app.get('/widget.js', (req, res) => {
  res.sendFile(path.join(publicDir, 'widget.js'))
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`Node API listening on http://localhost:${PORT}`))
