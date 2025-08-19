import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
const PORT = 5000;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// ===== MongoDB Connection =====
mongoose.connect('mongodb://localhost:27017/practice', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ===== Schema & Model =====
const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: String
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);

// ===== Routes =====

// 👉 Create Note
app.post('/note', async (req, res) => {
  try {
    const note = new Note(req.body);
    await note.save();
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Get Notes (with query, sorting, limit)
app.get('/note', async (req, res) => {
  try {
    const { title, sortBy = 'createdAt', order = 'desc', limit } = req.query;

    let query = {};
    if (title) {
      // Case-insensitive regex search
      query.title = new RegExp(title, 'i');
    }

    // Sorting object for mongoose
    let sortOrder = order === 'asc' ? 1 : -1;
    let sort = {};
    sort[sortBy] = sortOrder;

    // Build query
    let dbQuery = Note.find(query).sort(sort);

    if (limit) {
      dbQuery = dbQuery.limit(parseInt(limit));
    }

    const notes = await dbQuery.exec();
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Get Note by ID
app.get('/note/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Get Note by Exact Title
app.get('/note/title/:title', async (req, res) => {
  try {
    const note = await Note.findOne({ title: req.params.title });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Update Note
app.put('/note/:id', async (req, res) => {
  try {
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedNote) return res.status(404).json({ message: 'Note not found' });
    res.json(updatedNote);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Delete Note
app.delete('/note/:id', async (req, res) => {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Note not found' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Catch-all for 404s
app.use((req, res) => {
  res.status(404).send(`Route ${req.originalUrl} not found.`);
});

// ===== Start server =====
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);