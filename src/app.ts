import express from 'express';
import 'dotenv/config';
import morgan from 'morgan';

import authRoutes from './routes/auth';
import userRoutes from './routes/users';

const app = express();

app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// централизованный обработчик 404
app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

export default app;
