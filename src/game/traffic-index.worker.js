import {buildIndex} from './traffic-order.js';
self.onmessage=({data})=>self.postMessage(buildIndex(data));
