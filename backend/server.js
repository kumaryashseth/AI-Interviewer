import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import { Server } from "socket.io";
import { connectDB, disconnectDB } from "./config/db.js";
import cors from "cors";

const app = express();

connectDB();

const server = http.createServer(app);

const allowedOrigin = ["http://localhost:5174", "http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigin.includes(origin)) {
        callback(null, true);
      } else {
        if (process.env.NODE_ENV === "production") {
          callback(null, true);
        } else {
          return callback(new Error("Not allowed by CORS"));
        }
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization",'X-Requested-With'],
  }),
);


const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  },
});


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.set("io", io);

app.get("/", (req, res) => {
  res.send("Server is running");
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  const userId = socket.handshake.query.userId;
  if (userId) {
    socket.join(userId);
    console.log(`User connected: ${userId}`);
  
  }
  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});


