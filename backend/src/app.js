const express = require('express');
const cors = require('cors');
const { getPool } = require('./db');
const { validateEventPayload } = require('./validation');
const { computeEventSummary } = require('./algorithms/eventSummary');

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Create event
app.post('/events', async (req, res) => {
  const { valid, errors, parsed } = validateEventPayload(req.body);
  if (!valid) {
    return res.status(400).json({ errors });
  }

  const pool = getPool();
  const { name, description, start, end } = parsed;

  try {
    const [result] = await pool.execute(
      'INSERT INTO events (name, description, start_time, end_time) VALUES (?, ?, ?, ?)',
      [name, description, new Date(start), new Date(end)]
    );
    const [rows] = await pool.execute('SELECT * FROM events WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Error creating event', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all events
app.get('/events', async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM events ORDER BY start_time ASC');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching events', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Algorithmic summary endpoint
// NOTE: Defined before /events/:id so that "/events/summary" does not get treated as an ID.
app.get('/events/summary', async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM events');
    const summary = computeEventSummary(rows);
    res.json(summary);
  } catch (err) {
    console.error('Error computing summary', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single event
app.get('/events/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching event', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update event
app.put('/events/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const { valid, errors, parsed } = validateEventPayload(req.body);
  if (!valid) {
    return res.status(400).json({ errors });
  }

  const pool = getPool();
  const { name, description, start, end } = parsed;

  try {
    const [existing] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    await pool.execute(
      'UPDATE events SET name = ?, description = ?, start_time = ?, end_time = ? WHERE id = ?',
      [name, description, new Date(start), new Date(end), id]
    );
    const [rows] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    return res.json(rows[0]);
  } catch (err) {
    console.error('Error updating event', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete event
app.delete('/events/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  try {
    const pool = getPool();
    const [existing] = await pool.execute('SELECT * FROM events WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    await pool.execute('DELETE FROM events WHERE id = ?', [id]);
    return res.status(204).send();
  } catch (err) {
    console.error('Error deleting event', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = app;

