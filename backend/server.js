const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.get('/', (req, res) => {
  res.send('API is running...');
});

// must stay after all routes
app.use((err, req, res, next) => {
  console.error(err);
  const isUploadError = err.name === 'MulterError' || err.message.startsWith('Only PDF');
  const status = isUploadError ? 400 : err.status || 500;
  res.status(status).json({
    message: status < 500 ? err.message : 'Something went wrong',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});