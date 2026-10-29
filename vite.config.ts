import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

// Vite plugin to handle local image uploads in public/uploads
const imageUploadPlugin = (): Plugin => ({
  name: 'image-upload-handler',
  configureServer(server) {
    server.middlewares.use('/api/upload', (req, res, next) => {
      if (req.method !== 'POST') return next();

      let body = '';
      req.on('data', chunk => {
        body += chunk;
      });

      req.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const { filename, base64Data, contentType } = parsed;

          if (!base64Data) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Missing base64Data payload' }));
            return;
          }

          // Validate mime type
          const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
          const mime = contentType || 'image/jpeg';
          if (!allowedTypes.includes(mime)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid file type. Only JPEG, PNG, and WebP are supported.' }));
            return;
          }

          // Strip header if present
          const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
          const buffer = Buffer.from(cleanBase64, 'base64');

          // Validate size (max 5MB)
          if (buffer.length > 5 * 1024 * 1024) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'File size exceeds maximum 5MB limit.' }));
            return;
          }

          // Determine extension
          let ext = 'jpg';
          if (mime === 'image/png') ext = 'png';
          else if (mime === 'image/webp') ext = 'webp';

          const sanitizedName = (filename || 'upload')
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '-')
            .substring(0, 30);
          const uniqueFilename = `img-${Date.now()}-${sanitizedName}.${ext}`;

          const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }

          const targetPath = path.join(uploadDir, uniqueFilename);
          fs.writeFileSync(targetPath, buffer);

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            success: true,
            url: `/uploads/${uniqueFilename}`,
            filename: uniqueFilename,
            sizeBytes: buffer.length,
          }));
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || 'Failed to save image' }));
        }
      });
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), imageUploadPlugin()],
})

