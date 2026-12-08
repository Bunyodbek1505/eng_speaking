import mongoose from 'mongoose';
import { env } from './env';

let listenersRegistered = false;

export const isDbConnected = (): boolean => mongoose.connection.readyState === 1;

const registerConnectionListeners = (): void => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('✅  MongoDB connected');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('error', (error) => {
    console.error('❌  MongoDB error:', error);
  });
};

export const connectDB = async (): Promise<boolean> => {
  registerConnectionListeners();
  mongoose.set('bufferCommands', false);

  if (isDbConnected()) return true;

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    console.error(
      '⚠️  MongoDB connection failed. Server will continue in degraded mode.',
      error,
    );
    return false;
  }
};
