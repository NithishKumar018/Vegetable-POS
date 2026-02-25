const config = {
    // In development, we use the proxy/localhost
    // In production (Electron), we point to localhost:5000 explicitly or handle it via IPC if needed.
    // Since we are spawning the backend on port 5000, localhost:5000 is correct even in production.
    API_URL: 'http://localhost:5000/api',
    IMAGE_URL: 'http://localhost:5000'
};

export default config;
