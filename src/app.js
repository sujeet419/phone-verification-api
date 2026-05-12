const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const verificationRoutes = require('./routes/verificationRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

app.use('/api/verification', verificationRoutes);

app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('Phone Verification API Running');
});

module.exports = app;