import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: '未授权访问' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // @ts-ignore
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: '无效的令牌' });
  }
};

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // @ts-ignore
  const user = req.user;
  
  if (!user || (user.role !== 'admin' && user.role !== 'system_admin')) {
    return res.status(403).json({ message: '权限不足' });
  }
  
  next();
};
