require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const Diary = require('./models/Diary');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB 연결 오류:', err);
    res.status(500).send('데이터베이스 연결에 실패했습니다.');
  }
});

app.get('/', async (req, res) => {
  try {
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.render('index', { diaries });
  } catch (err) {
    res.status(500).send('일기 목록을 불러오는 중 오류가 발생했습니다.');
  }
});

app.get('/new', (req, res) => {
  res.render('new');
});

app.post('/diaries', async (req, res) => {
  try {
    const { title, weather, content } = req.body;
    await Diary.create({ title, weather, content });
    res.redirect('/');
  } catch (err) {
    res.status(500).send('일기 저장 중 오류가 발생했습니다.');
  }
});

app.get('/diaries/:id/edit', async (req, res) => {
  try {
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).send('일기를 찾을 수 없습니다.');
    res.render('edit', { diary });
  } catch (err) {
    res.status(500).send('수정 페이지를 여는 중 오류가 발생했습니다.');
  }
});

app.put('/diaries/:id', async (req, res) => {
  try {
    const { title, weather, content } = req.body;
    await Diary.findByIdAndUpdate(req.params.id, { title, weather, content });
    res.redirect('/');
  } catch (err) {
    res.status(500).send('일기 수정 중 오류가 발생했습니다.');
  }
});

app.delete('/diaries/:id', async (req, res) => {
  try {
    await Diary.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    res.status(500).send('일기 삭제 중 오류가 발생했습니다.');
  }
});

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
  });
}

module.exports = app;
