const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

app.use(express.json());

// koneksi PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'task_manager',
  password: 'Koko29',
  port: 5432,
});

// middleware logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date()}`);
  next();
});

// GET semua task
app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks');
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

// GET task by id
app.get('/tasks/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE id=$1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

// POST task
app.post('/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title tidak boleh kosong' });
    }

    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

// PUT update task
app.put('/tasks/:id', async (req, res) => {
  try {
    const { title, description, is_completed } = req.body;

    const check = await pool.query(
      'SELECT * FROM tasks WHERE id=$1',
      [req.params.id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    const result = await pool.query(
      'UPDATE tasks SET title=$1, description=$2, is_completed=$3 WHERE id=$4 RETURNING *',
      [title, description, is_completed, req.params.id]
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

// DELETE task
app.delete('/tasks/:id', async (req, res) => {
  try {
    const check = await pool.query(
      'SELECT * FROM tasks WHERE id=$1',
      [req.params.id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    await pool.query('DELETE FROM tasks WHERE id=$1', [req.params.id]);

    res.status(200).json({ message: 'Task berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

// jalankan server
app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});