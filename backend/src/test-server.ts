import http from 'http';
const server = http.createServer((req, res) => {
    res.end('Hello Node');
});
server.listen(3006, () => console.log('🚀 Minimal server running on http://localhost:3006'));
