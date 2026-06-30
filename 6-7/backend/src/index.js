import './config/env.js'
import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = process.env.PORT ?? 1001

async function startServer() {
  try {
    await connectDB()

    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`포트 ${PORT}가 이미 사용 중입니다.`)
        process.exit(1)
      }

      console.error('서버 시작 중 오류가 발생했습니다.', error)
      process.exit(1)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
