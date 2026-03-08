// Fallback entry nếu chưa có NestJS/TypeScript build
const http = require('http');
const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    service: 'api',
    database: process.env.DATABASE_URL ? 'configured' : 'not set',
    time: new Date().toISOString(),
  }));
});

server.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
