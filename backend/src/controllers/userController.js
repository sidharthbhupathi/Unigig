const pool = require('../config/db');

// GET /api/users/:id
const getUser = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.college, u.course, u.year, u.bio,
              u.avatar_url, u.rating, u.total_reviews, u.total_earned, u.created_at,
              ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL) AS skills
       FROM users u
       LEFT JOIN user_skills us ON u.id = us.user_id
       LEFT JOIN skills s ON us.skill_id = s.id
       WHERE u.id = $1 GROUP BY u.id`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'User not found' });

    const gigsResult = await pool.query(
      `SELECT id, title, category, price, price_type, delivery_days, tags, status, views, created_at
       FROM gigs WHERE poster_id=$1 AND status='active' ORDER BY created_at DESC LIMIT 6`,
      [req.params.id]
    );
    const reviewsResult = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.avatar_url AS reviewer_avatar
       FROM reviews r JOIN users u ON r.reviewer_id = u.id
       WHERE r.reviewee_id=$1 ORDER BY r.created_at DESC LIMIT 5`,
      [req.params.id]
    );

    res.json({ user: result.rows[0], gigs: gigsResult.rows, reviews: reviewsResult.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PATCH /api/users/me — update own profile
const updateProfile = async (req, res) => {
  const { name, bio, college, course, year, upi_id, skills } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users SET
        name=COALESCE($1,name), bio=COALESCE($2,bio), college=COALESCE($3,college),
        course=COALESCE($4,course), year=COALESCE($5,year), upi_id=COALESCE($6,upi_id)
       WHERE id=$7 RETURNING id,name,bio,college,course,year,upi_id,avatar_url,rating`,
      [name, bio, college, course, year, upi_id, req.user.id]
    );

    if (skills && Array.isArray(skills)) {
      await pool.query('DELETE FROM user_skills WHERE user_id=$1', [req.user.id]);
      for (const skillName of skills) {
        let skill = await pool.query('SELECT id FROM skills WHERE name ILIKE $1', [skillName]);
        if (!skill.rows.length) {
          skill = await pool.query('INSERT INTO skills (name) VALUES ($1) RETURNING id', [skillName]);
        }
        await pool.query('INSERT INTO user_skills (user_id, skill_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [req.user.id, skill.rows[0].id]);
      }
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/users/skills/all — list all skills for autocomplete
const getAllSkills = async (req, res) => {
  try {
    const result = await pool.query('SELECT name FROM skills ORDER BY name');
    res.json({ skills: result.rows.map(r => r.name) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getUser, updateProfile, getAllSkills };
