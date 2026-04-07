import path from 'path';

process.env.NODE_ENV = 'test';
process.env.CV_UPLOAD_DIR = path.join(__dirname, 'src', 'tests', 'upload-temp');
