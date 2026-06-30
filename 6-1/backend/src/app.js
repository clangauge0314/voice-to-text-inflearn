import cors from 'cors'
import express from 'express'
import routes from './routes/index.js'

const app = express()

app.set('trust proxy', 1)
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:1000',
  }),
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api', routes)

app.get('/', (req, res) => {
  res.send('Hello World')
})

export default app
