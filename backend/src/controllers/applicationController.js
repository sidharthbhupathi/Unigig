const pool = require('../config/db');

// POST /api/applications — apply for a gig
const applyForGig = async (req, res) => {
  const { gig_id, message } = req.body;
  if (!gig_id || !message) return res.status(400).json({ error: 'gig_id and message required' });
  try {
    const gig = await pool.query('SELECT poster_id FROM gigs WHERE id=$1 AND status=$2', [gig_id, 'active']);
    if (!gig.rows.length) return res.status(404).json({ error: 'Gig not found or inactive' });
    if (gig.rows[0].poster_id === req.user.id) return res.status(400).json({ error: 'Cannot apply to your own gig' });

    const result = await pool.query(
      `INSERT INTO applications (gig_id, applicant_id, message) VALUES ($1,$2,$3)
       ON CONFLICT (gig_id, applicant_id) DO NOTHING RETURNING *`,
      [gig_id, req.user.id, message]
    );
    if (!result.rows.length) return res.status(409).json({ error: 'Already applied to this gig' });
    res.status(201).json({ application: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/applications/gig/:gigId — poster sees applicants
const getGigApplications = async (req, res) => {
  try {
    const gig = await pool.query('SELECT poster_id FROM gigs WHERE id=$1', [req.params.gigId]);
    if (!gig.rows.length) return res.status(404).json({ error: 'Gig not found' });
    if (gig.rows[0].poster_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `SELECT a.*, u.name, u.college, u.avatar_url, u.rating, u.total_reviews
       FROM applications a JOIN users u ON a.applicant_id = u.id
       WHERE a.gig_id = $1 ORDER BY a.created_at DESC`,
      [req.params.gigId]
    );
    res.json({ applications: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/applications/my — student sees their own applications
const getMyApplications = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, g.title AS gig_title, g.price, g.category,
              u.name AS poster_name, u.college AS poster_college
       FROM applications a
       JOIN gigs g ON a.gig_id = g.id
       JOIN users u ON g.poster_id = u.id
       WHERE a.applicant_id = $1 ORDER BY a.created_at DESC`,
      [req.user.id]
    );
    res.json({ applications: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PATCH /api/applications/:id/status — accept or reject
const updateApplicationStatus = async (req, res) => {
  const { status } = req.body;
  if (!['accepted','rejected','completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const app = await pool.query(
      `SELECT a.*, g.poster_id FROM applications a JOIN gigs g ON a.gig_id = g.id WHERE a.id=$1`,
      [req.params.id]
    );
    if (!app.rows.length) return res.status(404).json({ error: 'Not found' });
    if (app.rows[0].poster_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      'UPDATE applications SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    res.json({ application: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/applications/:id/review — leave a review after completion
const leaveReview = async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating 1-5 required' });
  try {
    const app = await pool.query(
      `SELECT a.*, g.poster_id FROM applications a JOIN gigs g ON a.gig_id = g.id WHERE a.id=$1`,
      [req.params.id]
    );
    if (!app.rows.length) return res.status(404).json({ error: 'Not found' });
    if (app.rows[0].status !== 'completed') return res.status(400).json({ error: 'Can only review completed gigs' });

    const { poster_id, applicant_id, gig_id } = app.rows[0];
    const reviewee_id = req.user.id === poster_id ? applicant_id : poster_id;

    await pool.query(
      `INSERT INTO reviews (reviewer_id, reviewee_id, gig_id, application_id, rating, comment)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [req.user.id, reviewee_id, gig_id, req.params.id, rating, comment]
    );
    // update user rating
    await pool.query(
      `UPDATE users SET
        rating = (SELECT AVG(rating) FROM reviews WHERE reviewee_id=$1),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE reviewee_id=$1)
       WHERE id=$1`,
      [reviewee_id]
    );
    res.status(201).json({ message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { applyForGig, getGigApplications, getMyApplications, updateApplicationStatus, leaveReview };
