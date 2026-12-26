require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./DB/conn");

const app = express();
app.set("trust proxy", 1);
app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL
    ? new URL(process.env.CLIENT_URL).origin
    : "http://localhost:3000",
}));
app.use(cookieParser());
app.use(express.json());
app.use(require("./router/authRoutes"));
app.use(require("./router/bookingRoutes"));
app.use(require("./router/hallRoutes"));

if (require.main === module) {
  connectDB()
    .then(() => app.listen(process.env.PORT || 5000))
    .catch(() => {
      console.error("Cannot start Book It. Check DATABASE and MongoDB connectivity.");
      process.exitCode = 1;
    });
}

module.exports = app;
