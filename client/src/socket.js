import { io } from "socket.io-client";

//Read the backend Socket.IO URL from the environment
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

//Create one shared connection.
//autoConnect: false means App.jsx decides when to connection.
const socket = io(SOCKET_URL, {
  autoConnect: false,
});

export default socket;
