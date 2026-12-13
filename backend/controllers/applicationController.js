const Application = require('../models/Application');
const Job = require('../models/Job');
const path = require('path');

const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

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

    const filePath = path.join(__dirname, '..', application.resumeUrl);
    res.download(filePath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ message: 'Resume file not found' });
      }
    });
   } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You already applied to this job' });
    }
    res.status(500).json({ message: error.message });
  }
};

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    const application = await Application.create({
      job: req.params.jobId,
      candidate: req.user._id,
      resumeUrl,
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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

    const filePath = path.join(__dirname, '..', application.resumeUrl);
    res.download(filePath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ message: 'Resume file not found' });
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch resume' });
  }
};

module.exports = { applyToJob, getMyApplications, getApplicationsForJob, updateApplicationStatus , getResume };