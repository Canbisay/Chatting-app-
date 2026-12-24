import { Server } from 'socket.io';
// import { msg }  from '../models/msgs.js';

export function initSocket(server) {
  const io = new Server(server);

  io.on('connection', (socket) => {
    const room = socket.handshake.auth.sendername;
    if (room) {
      socket.join(room);
      console.log(`User ${room} connected (${socket.id})`);
    }
    
  socket.on('private_message', ({ to, text, from, replyTo = null }) => { 
  const payload = { from, to, text, replyTo };                          
  io.to(to).emit('new_message', payload);                               
  io.to(from).emit('new_message', payload);                             
});
  });

  return io;
}