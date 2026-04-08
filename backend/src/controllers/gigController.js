const pool = require('../config/db');

// GET /api/gigs  — list with filters
const getGigs = async (req, res) => {
  const { category, search, min_price, max_price, sort = 'newest', page = 1, limit = 12 } = req.query;
  const offset = (page - 1) * limit;
  const conditions = ["g.status = 'active'"];
  const values = [];
  let i = 1;

  if (category) { conditions.push(`g.category = $${i++}`); values.push(category); }
  if (search) {
    conditions.push(`(g.title ILIKE $${i} OR g.description ILIKE $${i})`);
    values.push(`%${search}%`); i++;
  }
  if (min_price) { conditions.push(`g.price >= $${i++}`); values.push(Number(min_price)); }
  if (max_price) { conditions.push(`g.price <= $${i++}`); values.push(Number(max_price)); }

  const where = conditions.join(' AND ');
  const orderMap = { newest: 'g.created_at DESC', price_asc: 'g.price ASC', price_desc: 'g.price DESC', rating: 'u.rating DESC' };
  const order = orderMap[sort] || orderMap.newest;

  try {
    const result = await pool.query(
      `SELECT g.*, u.name AS poster_name, u.college AS poster_college,
              u.avatar_url, u.rating AS poster_rating, u.total_reviews
       FROM gigs g
       JOIN users u ON g.poster_id = u.id
       WHERE ${where}
       ORDER BY ${order}
       LIMIT $${i++} OFFSET $${i++}`,
      [...values, Number(limit), offset]
    );
    const countRes = await pool.query(`SELECT COUNT(*) FROM gigs g WHERE ${where}`, values);
    res.json({ gigs: result.rows, total: Number(countRes.rows[0].count), page: Number(page) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/gigs/:id
const getGig = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, u.name AS poster_name, u.college AS poster_college,
              u.avatar_url, u.rating AS poster_rating, u.total_reviews, u.bio AS poster_bio
       FROM gigs g JOIN users u ON g.poster_id = u.id
       WHERE g.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Gig not found' });
    // increment views
    await pool.query('UPDATE gigs SET views = views + 1 WHERE id = $1', [req.params.id]);
    res.json({ gig: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/gigs  — create
const createGig = async (req, res) => {
  const { title, description, category, price, price_type, delivery_days, tags } = req.body;
  if (!title || !description || !category || !price || !delivery_days) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO gigs (poster_id, title, description, category, price, price_type, delivery_days, tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, title, description, category, price, price_type || 'fixed', delivery_days, tags || []]
    );
    res.status(201).json({ gig: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// PATCH /api/gigs/:id
const updateGig = async (req, res) => {
  const { title, description, price, delivery_days, tags, status } = req.body;
  try {
    const check = await pool.query('SELECT poster_id FROM gigs WHERE id=$1', [req.params.id]);
    if (!check.rows.length) return res.status(404).json({ error: 'Not found' });
    if (check.rows[0].poster_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      `UPDATE gigs SET title=COALESCE($1,title), description=COALESCE($2,description),
       price=COALESCE($3,price), delivery_days=COALESCE($4,delivery_days),
       tags=COALESCE($5,tags), status=COALESCE($6,status)
       WHERE id=$7 RETURNING *`,
      [title, description, price, delivery_days, tags, status, req.params.id]
    );
    res.json({ gig: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /api/gigs/:id
const deleteGig = async (req, res) => {
  try {
    const check = await pool.query('SELECT poster_id FROM gigs WHERE id=$1', [req.params.id]);
    if (!check.rows.length) return res.status(404).json({ error: 'Not found' });
    if (check.rows[0].poster_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    await pool.query("UPDATE gigs SET status='deleted' WHERE id=$1", [req.params.id]);
    res.json({ message: 'Gig deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/gigs/my — current user's gigs
const getMyGigs = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, COUNT(a.id) AS application_count
       FROM gigs g LEFT JOIN applications a ON g.id = a.gig_id
       WHERE g.poster_id = $1 AND g.status != 'deleted'
       GROUP BY g.id ORDER BY g.created_at DESC`,
      [req.user.id]
    );
    res.json({ gigs: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getGigs, getGig, createGig, updateGig, deleteGig, getMyGigs };
