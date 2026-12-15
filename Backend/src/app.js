const express = require('express');
const cookiParser = require('cookie-parser')
const cors = require('cors')

const app  = express();
// middleware
app.use(express.json())  // it allows to read data from req.body
app.use(cookiParser());
app.use(cors({
    origin:"http://localhost:5173",
    credentials: true
}))

/* Require all the routes here */
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes')

/* using all the routes here */
app.use('/api/auth', authRouter);         // /api/auth is PREFIX
app.use('/api/interview', interviewRouter)

module.exports = app