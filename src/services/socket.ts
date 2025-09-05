import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectSocket(token: string) {
  if (socket) return socket;
  console.log('Connecting socket to', (window as any).API_HOST || 'http://localhost:5000');
  socket = io((window as any).API_HOST || 'http://localhost:5000', {
    auth: { token },
    transports: ['websocket']
  });
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
