const http = require('http');

const req = http.request({
  hostname: 'localhost',
  port: 5226,
  path: '/api/nexcare/radiologyorders',
  method: 'GET',
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log("Response:", res.statusCode, data.substring(0, 500)));
});
req.end();
