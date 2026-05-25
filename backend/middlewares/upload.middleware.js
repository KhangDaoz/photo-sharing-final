import multer from 'multer';
import path from 'path';
import fs from 'fs';

function createUpload(dest = 'uploads') {
  const uploadsDir = path.resolve(process.cwd(), dest);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      const base = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, base + ext);
    }
  });

  return multer({ storage });
}

const uploadImages = createUpload('images');

export { createUpload, uploadImages };
