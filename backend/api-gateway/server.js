const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  alerts: process.env.ALERT_SERVICE_URL || 'http://localhost:3002',
  reports: process.env.REPORT_SERVICE_URL || 'http://localhost:3003',
  resources: process.env.RESOURCE_SERVICE_URL || 'http://localhost:3004',
  tracking: process.env.TRACKING_SERVICE_URL || 'http://localhost:3005',
  hospitals: process.env.HOSPITAL_SERVICE_URL || 'http://localhost:3006',
  volunteers: process.env.VOLUNTEER_SERVICE_URL || 'http://localhost:3008'
};

app.use('/api/auth', createProxyMiddleware({ target: services.auth, changeOrigin: true }));
app.use('/api/alerts', createProxyMiddleware({ target: services.alerts, changeOrigin: true }));
app.use('/api/reports', createProxyMiddleware({ target: services.reports, changeOrigin: true }));
app.use('/api/resources', createProxyMiddleware({ target: services.resources, changeOrigin: true }));
app.use('/api/tracking', createProxyMiddleware({ target: services.tracking, changeOrigin: true }));
app.use('/api/hospitals', createProxyMiddleware({ target: services.hospitals, changeOrigin: true }));
app.use('/api/volunteers', createProxyMiddleware({ target: services.volunteers, changeOrigin: true }));

app.get('/health', (req, res) => res.json({ status: 'healthy', service: 'API Gateway', timestamp: new Date().toISOString() }));
app.get('/api/health', (req, res) => res.json({ status: 'healthy', service: 'API Gateway', services: Object.keys(services) }));

app.listen(PORT, '0.0.0.0', () => console.log(`API Gateway running on port ${PORT}`));
