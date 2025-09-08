import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;


export function connectSocket(token: string) {
  if (socket) return socket;
  console.log('Connecting socket to', SOCKET_URL);
  socket = io(SOCKET_URL, {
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
