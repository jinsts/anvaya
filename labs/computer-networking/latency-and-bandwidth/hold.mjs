// Opens a connection to the server and holds it, idle, for a second.
import { connect } from 'node:net';
const socket = connect(8080, '10.0.0.2');
socket.on('connect', () => setTimeout(() => socket.destroy(), 1000));
