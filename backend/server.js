/**
 * server.js
 * 
 * Main orchestration entry point for the Express backend server.
 * Instantiates middleware, body parsers, registers routes, and handles
 * server startup logging.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const adController = require('./controllers/adController');

const app = express();
const PORT = process.env.PORT || 5000;

// Standard Middlewares
app.use(cors({
  origin: '*', // Allow all origins for developers testing locally
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Main Endpoint Integration
app.post('/api/generate-ad', adController.generateAd);

// System Health-check / Root endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    apiKeysLoaded: {
      gemini: !!process.env.GEMINI_API_KEY,
      openai: !!process.env.OPENAI_API_KEY
    }
  });
});

// Serve frontend static assets
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Serve index.html for any other requests (React Router fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Global Fallback Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack || err);
  res.status(500).json({
    success: false,
    error: err.message || 'An unexpected server error occurred.'
  });
});

// Spin up server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 AI Ad Creative Generator Server running on Port ${PORT}`);
  console.log(`🔗 Healthcheck available at: http://localhost:${PORT}/health`);
  console.log(`🔑 Gemini Key Configured: ${!!process.env.GEMINI_API_KEY ? 'YES' : 'NO'}`);
  console.log(`🔑 OpenAI Key Configured: ${!!process.env.OPENAI_API_KEY ? 'YES' : 'NO'}`);
  console.log(`=======================================================`);
});
