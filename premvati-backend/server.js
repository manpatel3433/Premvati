const http = require('http');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/environment');
const connectDB = require('./config/db');
const configureSocket = require('./config/socket');
const routes = require('./src/routes');
const { errorHandler, notFoundHandler } = require('./src/middlewares/error.middleware');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
configureSocket(server);

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Middleware Pipeline
app.use(cors({
  origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api', routes);

// Welcome / Root Ping
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Premvati Restaurant Management & Ordering Platform API',
    documentation: '/api/health',
    version: '1.0.0'
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Server Startup
const startServer = async () => {
  try {
    await connectDB();
    const ensureEssentialAccounts = require('./src/utils/ensureAccounts');
    await ensureEssentialAccounts();

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ [Port Conflict] Port ${env.port} is already in use by another instance or process.`);
        console.error(`👉 Stop the existing process running on port ${env.port} or run 'npm run free-port' before starting.\n`);
        process.exit(1);
      }
      console.error(`[Server Error] ${err.message}`);
      process.exit(1);
    });

    server.listen(env.port, () => {
      console.log(`\n=============================================================`);
      console.log(`🌿 PREMVATI MULTI-BRANCH RESTAURANT ENGINE IS ONLINE! 🌿`);
      console.log(`=============================================================`);
      console.log(`🚀 Server running on port: http://localhost:${env.port}`);
      console.log(`📡 WebSocket server initialized on port: ${env.port}`);
      console.log(`🛠️  Health Check: http://localhost:${env.port}/api/health`);
      console.log(`🔑 Demo Staff Logins (Password for all: Role@123):`);
      console.log(`   • Super Admin: admin@premvati.com     (Admin@123)`);
      console.log(`   • Cashier:     cashier.sg@premvati.com or cashier@premvati.com (Cashier@123)`);
      console.log(`   • Chef:        chef.sg@premvati.com    or chef@premvati.com    (Chef@123)`);
      console.log(`🌱 Run 'npm run seed' to re-seed all multi-branch dishes & menus`);
      console.log(`=============================================================\n`);
    });
  } catch (error) {
    console.error(`[Startup Failure] Could not launch Premvati backend: ${error.message}`);
    process.exit(1);
  }
};

// Graceful termination
const shutdown = () => {
  console.log('\n[Server] Graceful termination triggered...');
  server.close(() => {
    console.log('[Server] HTTP and WebSocket services closed.');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
