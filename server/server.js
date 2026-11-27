import dotenv from 'dotenv';
dotenv.config();
import express from "express";
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start server
const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 HealthHeaven Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Base API: http://localhost:${PORT}/api/v1`);
    console.log(`====================================================`);
  });

  // Handle Unhandled Promise Rejections
  process.on('unhandledRejection', (err) => {
    console.error(`[UnhandledRejection] ${err.name}: ${err.message}`);
    console.error(err.stack);
  });

  // Handle Uncaught Exceptions
  process.on('uncaughtException', (err) => {
    console.error(`[UncaughtException] ${err.name}: ${err.message}`);
    console.error(err.stack);
  });

  // Graceful shutdown on termination signals
  const shutdown = async () => {
    console.log('\n[Server] Received kill signal, shutting down gracefully...');
    server.close(async () => {
      console.log('[Server] Closed out remaining connections.');
      await disconnectDB();
      process.exit(0);
    });

    // Force shutdown after 10s if hangs
    setTimeout(() => {
      console.error('[Server] Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer();
