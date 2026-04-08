// routes/applications.js
const express = require('express');
const router = express.Router();
const { applyForGig, getGigApplications, getMyApplications, updateApplicationStatus, leaveReview } = require('../controllers/applicationController');
const auth = require('../middleware/auth');

router.post('/', auth, applyForGig);
router.get('/my', auth, getMyApplications);
router.get('/gig/:gigId', auth, getGigApplications);
router.patch('/:id/status', auth, updateApplicationStatus);
router.post('/:id/review', auth, leaveReview);

module.exports = router;
