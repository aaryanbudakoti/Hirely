const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['employer', 'candidate'],
      required: [true, 'Role is required'],
    },
    companyName: {
      type: String,
      trim: true,
    },
    studentProfile: {
      rollNumber: { type: String, trim: true },
      phone: { type: String, match: [/^\d{10}$/, 'Phone must be 10 digits'] },
      branch: { type: String, enum: ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'] },
      batch: { type: Number, min: 2000, max: 2100 },
      cgpa: { type: Number, min: 0, max: 10 },
      tenthPercent: { type: Number, min: 0, max: 100 },
      twelfthPercent: { type: Number, min: 0, max: 100 },
      activeBacklogs: { type: Number, min: 0 },
      skills: [String],
      linkedin: String,
      github: String,
      photoPublicId: String,
      photoFormat: String,
      verified: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Two students can't share a roll number
userSchema.index(
  { 'studentProfile.rollNumber': 1 },
  { unique: true, partialFilterExpression: { 'studentProfile.rollNumber': { $type: 'string' } } }
);

// Hash password before saving — but only if it changed
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare entered password with the hashed one
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);