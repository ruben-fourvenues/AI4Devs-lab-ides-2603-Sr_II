import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import express from 'express';
import dotenv from 'dotenv';
import candidatesRouter from './candidates/candidates.router';
import { ensureCvUploadDirSync } from './candidates/candidateFileStorage';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();
ensureCvUploadDirSync();

export const app = express();

const port = 3010;

app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }),
);

app.get('/', (_req, res) => {
  res.send('Hola LTI!');
});

app.use('/api/candidates', candidatesRouter);

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
