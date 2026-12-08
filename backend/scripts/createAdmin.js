require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

const { connectDatabase, disconnectDatabase } = require('../config/db')
const Admin = require('../src/models/Admin')

async function createAdmin() {
  const name = process.env.ADMIN_NAME
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!name || !email || !password) {
    throw new Error(
      'Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env',
    )
  }

  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters')
  }

  await connectDatabase()

  const existingAdmin = await Admin.findOne({ email }).exec()
  if (existingAdmin) {
    console.log(`Admin already exists: ${email}`)
    await disconnectDatabase()
    return
  }

  const admin = new Admin({ name, email })
  await admin.setPassword(password)
  await admin.save()

  console.log(`Admin created: ${email}`)
  await disconnectDatabase()
}

createAdmin().catch(async (error) => {
  console.error(error.message)
  await disconnectDatabase()
  process.exit(1)
})
