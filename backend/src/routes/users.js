const express = require('express');
const router = express.Router();
const { getUser, updateProfile, getAllSkills } = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/skills/all', getAllSkills);
router.get('/:id', getUser);
router.patch('/me', auth, updateProfile);

module.exports = router;
