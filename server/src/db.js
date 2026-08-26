import mongoose from 'mongoose'

export async function connectDb(uri) {
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  const { host, port, name } = mongoose.connection
  console.log(`[db] connected to mongodb://${host}:${port}/${name}`)
  return mongoose.connection
}

export async function disconnectDb() {
  await mongoose.disconnect()
}
