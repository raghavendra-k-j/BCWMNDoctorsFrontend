/**
 * Custom server startup script
 * Reads configuration from package.json and environment files
 * Starts the React Router server with an identifiable process title and startup banner
 * 
 * Usage:
 *   NODE_ENV=local npm run start   (loads env/local.env)
 *   NODE_ENV=dev npm run start     (loads env/dev.env)
 *   NODE_ENV=test npm run start    (loads env/test.env)
 *   NODE_ENV=prod npm run start    (loads env/prod.env)
 * 
 * Environment priority:
 *   1. System environment variables (highest priority)
 *   2. env/{NODE_ENV}.env file
 *   3. .env file (legacy fallback)
 *   4. package.json appConfig (defaults)
 */

import dotenv from 'dotenv';
import { createServer } from 'http';
import { createRequestHandler } from '@react-router/express';
import express from 'express';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Determine which environment to load
const nodeEnv = process.env.NODE_ENV || 'local';
const envFilePath = join(__dirname, 'env', `${nodeEnv}.env`);
const legacyEnvPath = join(__dirname, '.env');

// Load environment file based on NODE_ENV
if (existsSync(envFilePath)) {
  console.log(`[ENV] Loading environment: ${nodeEnv} (from env/${nodeEnv}.env)`);
  dotenv.config({ path: envFilePath });
} else if (existsSync(legacyEnvPath)) {
  console.log(`[ENV] Environment file env/${nodeEnv}.env not found, falling back to .env`);
  dotenv.config({ path: legacyEnvPath });
} else {
  console.log(`[ENV] No environment file found, using system environment variables only`);
}

// Read package.json for app configuration
const packageJson = JSON.parse(readFileSync(join(__dirname, 'package.json'), 'utf-8'));
const appConfig = packageJson.appConfig || {};
const displayName = appConfig.displayName || packageJson.name || 'React App';

// Port priority: CLI env var > env file > package.json > default
const port = parseInt(process.env.PORT, 10) || appConfig.port || 3000;

// Set process title for easy identification in task manager/ps
process.title = displayName;

// Print startup banner
const bannerWidth = 50;
const horizontalLine = '═'.repeat(bannerWidth - 2);
const emptyLine = '║' + ' '.repeat(bannerWidth - 2) + '║';

function centerText(text, width) {
  const padding = width - 2 - text.length;
  const leftPad = Math.floor(padding / 2);
  const rightPad = padding - leftPad;
  return '║' + ' '.repeat(leftPad) + text + ' '.repeat(rightPad) + '║';
}

console.log('\n');
console.log('╔' + horizontalLine + '╗');
console.log(emptyLine);
console.log(centerText(displayName.toUpperCase(), bannerWidth));
console.log(centerText(`Environment: ${nodeEnv.toUpperCase()}`, bannerWidth));
console.log(centerText(`Port: ${port}`, bannerWidth));
console.log(emptyLine);
console.log('╚' + horizontalLine + '╝');
console.log('\n');

// Import and start the server
async function startServer() {
  try {
    // Dynamic import of the built server
    const build = await import('./build/server/index.js');
    
    const app = express();
    
    // Serve static files from build/client with caching
    app.use(express.static(join(__dirname, 'build/client'), {
      immutable: true,
      maxAge: '1y',
    }));
    
    // Handle all requests with React Router
    app.use(createRequestHandler({ build }));
    
    const server = createServer(app);
    
    server.listen(port, () => {
      console.log(`[${displayName}] Server is ready at http://localhost:${port}`);
    });
    
    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      console.log(`[${displayName}] Shutting down...`);
      server.close(() => {
        console.log(`[${displayName}] Server closed`);
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log(`\n[${displayName}] Interrupted, shutting down...`);
      server.close(() => {
        console.log(`[${displayName}] Server closed`);
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error(`[${displayName}] Failed to start server:`, error);
    process.exit(1);
  }
}

startServer();
