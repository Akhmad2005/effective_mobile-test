import 'express';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: {
      userId: number;
      role: 'admin' | 'user';
      isActive: boolean;
    };
  }
}
