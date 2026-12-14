const crypto = require('crypto');
const cloudinary = require('../config/cloudinary');

// Only the officer may change these once a profile is verified
const ACADEMIC_FIELDS = ['rollNumber', 'branch', 'batch', 'cgpa', 'tenthPercent', 'twelfthPercent', 'activeBacklogs'];
const ALLOWED_FIELDS = [...ACADEMIC_FIELDS, 'phone', 'skills', 'linkedin', 'github'];

const getProfile = (req, res) => {
  const { name, email, studentProfile } = req.user;
  res.json({ name, email, studentProfile });
};

const updateProfile = async (req, res) => {
  try {
    const profile = req.user.studentProfile;

    for (const field of ALLOWED_FIELDS) {
      if (req.body?.[field] === undefined) continue;
      const value = req.body[field] === '' ? undefined : req.body[field];

      if (profile?.verified && ACADEMIC_FIELDS.includes(field)) {
        if (String(value) !== String(profile[field])) {
          return res.status(403).json({ message: `${field} is verified and can't be changed` });
        }
        continue;
      }
      req.user.set(`studentProfile.${field}`, value);
    }

    await req.user.save();
    getProfile(req, res);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'This roll number is already registered' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: 'Could not save profile' });
  }
};

// Check the file's first bytes, not just its name
const isJpgOrPng = (buffer) =>
  buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
  buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));

const uploadPhoto = async (req, res) => {
  try {
    if (!req.file || !isJpgOrPng(req.file.buffer)) {
      return res.status(400).json({ message: 'Please upload a JPG or PNG photo' });
    }

    const uploaded = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { type: 'authenticated', public_id: `hirely/photos/${crypto.randomUUID()}` },
          (error, result) => (error ? reject(error) : resolve(result))
        )
        .end(req.file.buffer);
    });

    const oldPublicId = req.user.studentProfile?.photoPublicId;
    req.user.set('studentProfile.photoPublicId', uploaded.public_id);
    req.user.set('studentProfile.photoFormat', uploaded.format);
    await req.user.save();

    if (oldPublicId) {
      await cloudinary.uploader.destroy(oldPublicId, { type: 'authenticated' });
    }
    res.json({ message: 'Photo updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not upload photo' });
  }
};

const getPhoto = async (req, res) => {
  try {
    const profile = req.user.studentProfile;
    if (!profile?.photoPublicId) return res.status(404).json({ message: 'No photo' });

    const url = cloudinary.url(profile.photoPublicId, {
      type: 'authenticated',
      sign_url: true,
      format: profile.photoFormat,
    });
    const file = await fetch(url);
    if (!file.ok) return res.status(404).json({ message: 'Photo not found' });

    res.type(profile.photoFormat);
    res.send(Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch photo' });
  }
};

module.exports = { getProfile, updateProfile, uploadPhoto, getPhoto };