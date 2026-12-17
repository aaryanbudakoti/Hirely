const path = require('path');
const crypto = require('crypto');
const Application = require('../models/Application');
const Job = require('../models/Job');

const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (buffer, publicId) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { resource_type: 'raw', type: 'authenticated', public_id: publicId },
        (error, result) => (error ? reject(error) : resolve(result))
      )
      .end(buffer);
  });


// apply to a job with resume upload
const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ message: 'This drive is closed' });

const { minCgpa = 0, branches = [], maxBacklogs } = job.eligibility || {};
const p = req.user.studentProfile || {};

  if (minCgpa > 0 && !(p.cgpa >= minCgpa))
    return res.status(403).json({ message: `Minimum CGPA required is ${minCgpa}` });
  if (branches.length && !branches.includes(p.branch))
    return res.status(403).json({ message: 'Your branch is not eligible' });
  if (maxBacklogs != null && !(p.activeBacklogs <= maxBacklogs))
    return res.status(403).json({ message: 'You do not meet the backlog criteria' });
      if (!req.file) {
        return res.status(400).json({ message: 'Resume file is required' });
    }

    const existingApplication = await Application.findOne({
      job: req.params.jobId,
      candidate: req.user._id,
    });
    if (existingApplication) {
      return res.status(400).json({ message: 'You already applied to this job' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const publicId = `hirely/resumes/${crypto.randomUUID()}${ext}`;
    const uploaded = await uploadToCloudinary(req.file.buffer, publicId);


    try {
      const application = await Application.create({
        job: req.params.jobId,
        candidate: req.user._id,
        resumePublicId: uploaded.public_id,
        resumeName: req.file.originalname,
      });
      res.status(201).json(application);
    } catch (error) {
      // don't leave an orphan file if the database write fails
      await cloudinary.uploader.destroy(uploaded.public_id, {
        resource_type: 'raw',
        type: 'authenticated',
      });
      throw error;
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You already applied to this job' });
    }
    console.error(error);
    res.status(500).json({ message: 'Could not submit application' });
  }
};

//  get all applications for the logged-in candidate
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id }).populate('job');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getApplicationsForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const applications = await Application.find({ job: req.params.jobId }).populate('candidate', 'name email');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = req.body.status;
    await application.save();

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getResume = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    const userId = req.user._id.toString();
    const isOwner = application.candidate.toString() === userId;
    const isPoster = application.job?.postedBy.toString() === userId;

    if (!isOwner && !isPoster) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const url = cloudinary.url(application.resumePublicId, {
      resource_type: 'raw',
      type: 'authenticated',
      sign_url: true,
    });
    const file = await fetch(url);
    if (!file.ok) return res.status(404).json({ message: 'Resume file not found' });

    res.attachment(application.resumeName);
    res.send(Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch resume' });
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
  getResume,
};