import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

/** Admin accounts only — seeded from env. There is no public signup route. */
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, default: 'Administrator', trim: true },
    role: { type: String, enum: ['admin'], default: 'admin' },
  },
  { timestamps: true },
)

userSchema.statics.hashPassword = (plain) => bcrypt.hash(plain, 12)

userSchema.methods.verifyPassword = function verifyPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash)
}

export const User = mongoose.model('User', userSchema)
