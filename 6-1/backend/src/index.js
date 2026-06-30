import './config/env.js'
import app from './app.js'

const PORT = process.env.PORT ?? 1001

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
