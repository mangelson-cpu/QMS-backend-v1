import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { sequelize, connectDB } from './config/db';
import { seedSuperAdmin } from './utils/seed';

// Initialiser les variables d'environnement
dotenv.config();

// Importer les modèles publics pour s'assurer qu'ils sont reconnus par sequelize
import Filiale from './models/Filiale';
import User from './models/User';
import publicRoutes from './routes/publicRoutes';
import authRoutes from './routes/authRoutes';
import filialeRoutes from './routes/filialeRoutes';
import agenceRoutes from './routes/agenceRoutes';
import serviceRoutes from './routes/serviceRoutes';
import guichetRoutes from './routes/guichetRoutes';
import priorityRoutes from './routes/priorityRoutes';
import ticketRoutes from './routes/ticketRoutes';
import evaluationRoutes from './routes/evaluationRoutes';

const app = express();

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://127.0.0.1:5173'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'x-filiale-id']
}));
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lancement de l'application
const startApp = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Sync Database Models (public schema only for startup)
    if (process.env.NODE_ENV === 'development') {
      await Filiale.sync({ alter: true });
      await User.sync({ alter: true });
      console.log('Public Database synced');

      // 3. Création automatique de l'utilisateur super_admin
      await seedSuperAdmin();
    }

// Basic Route
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to QMS Backend API (TypeScript)' });
});

// API Routes
app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/filiales', filialeRoutes);
app.use('/api/agences', agenceRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/guichets', guichetRoutes);
app.use('/api/priorities', priorityRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/evaluations', evaluationRoutes);

    // Error Handling Middleware
    app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      console.error(err.stack);
      res.status(500).send({ error: 'Something went wrong!' });
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start the application:', error);
    process.exit(1);
  }
};

startApp();
