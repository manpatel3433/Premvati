const { Server } = require('socket.io');
const socketService = require('../src/services/socket.service');
const env = require('./environment');

const configureSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  socketService.init(io);

  return io;
};

module.exports = configureSocket;
