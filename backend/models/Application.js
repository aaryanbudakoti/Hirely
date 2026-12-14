const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resumePublicId: {
      type: String,
      required: true,
      },
      resumeName: {
        type: String,
        required: true,
      },
      status: {
        type: String,
        enum: ['pending', 'reviewed', 'accepted', 'rejected'],
        default: 'pending',
      },
    },
  { timestamps: true }
);
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
module.exports = mongoose.model('Application', applicationSchema);