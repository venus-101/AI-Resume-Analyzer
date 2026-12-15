const express = require('express');
const cookiParser = require('cookie-parser')
const cors = require('cors')

const app  = express();
// middleware
app.use(express.json())  // it allows to read data from req.body
app.use(cookiParser());
// app.use(cors({
//     origin:"http://localhost:5173",
//     credentials: true
// }))

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true
}));

/* Require all the routes here */
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes')

/* using all the routes here */
app.use('/api/auth', authRouter);         // /api/auth is PREFIX
app.use('/api/interview', interviewRouter)

module.exports = app