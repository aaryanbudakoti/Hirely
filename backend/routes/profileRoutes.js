const express = require('express');
const multer = require('multer');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { getProfile, updateProfile, uploadPhoto, getPhoto } = require('../controllers/profileController');

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB max
});

router.use(protect, authorizeRoles('candidate'));
router.get('/me', getProfile);
router.put('/me', updateProfile);
router.put('/me/photo', photoUpload.single('photo'), uploadPhoto);
router.get('/me/photo', getPhoto);

module.exports = router;