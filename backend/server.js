// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Database connections
import connectDB from './config/database.js';
import redisClient from './config/redis.js';
import { connectRabbitMQ } from './config/rabbitmq.js';
import { startEmailWorker } from './queues/workers/emailWorker.js';

// Routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import prescriptionRoutes from './routes/prescriptions.js';
import pharmacyRoutes from './routes/pharmacy.js';
import notificationRoutes from './routes/notifications.js';
import reminderRoutes from './routes/reminders.js';
import uploadRoutes from './routes/uploads.js';
import analyticsRoutes from './routes/analytics.js';
import contactRoutes from './routes/contact.js';
import medicalHistoryRoutes from './routes/medicalHistory.js';
import adminRoutes from './routes/admin.js';
import videoRoutes from './routes/video.js';

// Middleware
import errorHandler from './middleware/errorHandler.js';
import rateLimiter from './middleware/rateLimit.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST']
  }
});

// Connect to databases
await connectDB();
await connectRabbitMQ();
startEmailWorker();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(rateLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Attach Redis to request
app.use((req, res, next) => {
  req.redis = redisClient;
  next();
});

// Static files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/video', videoRoutes);

// Socket.io for real-time features
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-user', (userId) => {
    socket.join(`user:${userId}`);
  });

  socket.on('join-doctor', (doctorId) => {
    socket.join(`doctor:${doctorId}`);
  });

  // WebRTC Signaling for Video Consultations
  socket.on('join-video-room', ({ roomId, userId }) => {
    console.log(`User ${userId} joining video room ${roomId}`);
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { userId, socketId: socket.id });
  });

  socket.on('offer', ({ roomId, offer, userId }) => {
    socket.to(roomId).emit('offer', { offer, userId, socketId: socket.id });
  });

  socket.on('answer', ({ roomId, answer, userId }) => {
    socket.to(roomId).emit('answer', { answer, userId, socketId: socket.id });
  });

  socket.on('ice-candidate', ({ roomId, candidate, userId }) => {
    socket.to(roomId).emit('ice-candidate', { candidate, userId });
  });

  socket.on('leave-video-room', ({ roomId, userId }) => {
    console.log(`User ${userId} leaving video room ${roomId}`);
    socket.to(roomId).emit('user-left', { userId });
    socket.leave(roomId);
  });

  socket.on('end-video-call', ({ roomId, userId }) => {
    console.log(`User ${userId} ending video call in room ${roomId}`);
    io.to(roomId).emit('call-ended', { userId });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.set('io', io);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { io };