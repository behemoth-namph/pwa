const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 8000;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                fs.readFile('./index.html', (error, content) => {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end(content, 'utf-8');
                });
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
                res.end();
            }
        } else {
            res.writeHead(200, { 'Content-Type': mimeType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(port, () => {
    console.log(`🚀 PWA Demo server đang chạy tại http://localhost:${port}/`);
    console.log('📱 Mở URL trên để xem ứng dụng PWA');
    console.log('💡 Để test trên mobile, sử dụng IP của máy thay vì localhost');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('👋 Server đang đóng...');
    server.close(() => {
        console.log('✅ Server đã đóng thành công');
    });
});

process.on('SIGINT', () => {
    console.log('👋 Server đang đóng...');
    server.close(() => {
        console.log('✅ Server đã đóng thành công');
    });
});