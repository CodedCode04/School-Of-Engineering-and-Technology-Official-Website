import app from '../src/app.js';

const server = app.listen(0, '127.0.0.1', async () => {
    const { port } = server.address();

    try {
        const response = await fetch(`http://127.0.0.1:${port}/health`);
        const body = await response.json();

        if (!response.ok || body.status !== 'ok') {
            throw new Error(`Health check failed with status ${response.status}`);
        }

        console.log('Backend smoke test passed: /health');
        server.close();
    } catch (error) {
        console.error('Backend smoke test failed:', error.message);
        server.close(() => process.exitCode = 1);
    }
});

server.on('error', error => {
    console.error('Backend smoke test server failed:', error.message);
    process.exitCode = 1;
});
