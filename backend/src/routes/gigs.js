const express = require('express');
const router = express.Router();
const { getGigs, getGig, createGig, updateGig, deleteGig, getMyGigs } = require('../controllers/gigController');
const auth = require('../middleware/auth');

router.get('/', getGigs);
router.get('/my', auth, getMyGigs);
router.get('/:id', getGig);
router.post('/', auth, createGig);
router.patch('/:id', auth, updateGig);
router.delete('/:id', auth, deleteGig);

module.exports = router;
