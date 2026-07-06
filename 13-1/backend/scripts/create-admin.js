import '../src/config/env.js'
import mongoose from 'mongoose'
import { connectDB } from '../src/config/db.js'
import Admin from '../src/models/Admin.js'

function parseArgs() {
  const args = process.argv.slice(2)
  const result = {}

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--email') result.email = args[i + 1]
    if (args[i] === '--password') result.password = args[i + 1]
    if (args[i] === '--name') result.name = args[i + 1]
  }

  return result
}

async function main() {
  const { email, password, name } = parseArgs()

  if (!email?.trim() || !password || !name?.trim()) {
    console.error(
      'Usage: node scripts/create-admin.js --email <email> --password <password> --name <name>',
    )
    process.exit(1)
  }

  if (password.length < 6) {
    console.error('비밀번호는 6자 이상이어야 합니다.')
    process.exit(1)
  }

  await connectDB()

  const normalizedEmail = email.trim().toLowerCase()
  let admin = await Admin.findOne({ email: normalizedEmail }).select('+password')

  if (admin) {
    admin.name = name.trim()
    admin.password = password
    await admin.save()
    console.log('관리자 계정이 업데이트되었습니다:', normalizedEmail)
  } else {
    admin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    })
    console.log('관리자 계정이 생성되었습니다:', normalizedEmail)
  }

  console.log('id:', admin._id.toString())
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
