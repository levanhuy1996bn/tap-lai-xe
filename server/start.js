import {Community} from './community.js';
import {Server} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {Convoy} from './convoy.js';
const server=new Server({transport:new WebSocketTransport({maxPayload:4096}),greet:false});
server.define('convoy',Convoy);
server.define('community',Community);
await server.listen(Number(process.env.CONVOY_PORT||2567),process.env.CONVOY_HOST||'127.0.0.1');
console.log('Convoy ready');
