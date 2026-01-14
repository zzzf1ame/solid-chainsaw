import { Request, Response } from 'express';
import prisma from '../prisma.js';

// 获取用户列表 (管理员)
export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search as string;
    const role = req.query.role as string;

    const where: any = {};

    if (search) {
      where.OR = [
        { username: { contains: search } },
        { email: { contains: search } },
        { name: { contains: search } }
      ];
    }

    if (role) {
      where.role = role;
    }

    const [total, users] = await prisma.$transaction([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          status: true,
          creditScore: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.json({
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: '获取用户列表失败' });
  }
};

// 更新用户信息/状态 (管理员)
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role, status, name, phone, email } = req.body;

    // 防止修改系统管理员角色
    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (targetUser?.role === 'system_admin' && role && role !== 'system_admin') {
      return res.status(403).json({ message: '无法修改系统管理员角色' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        role,
        status,
        name,
        phone,
        email
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        status: true,
        creditScore: true
      }
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: '更新用户失败' });
  }
};

// 获取用户借阅历史 (管理员或本人)
export const getUserHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const requestUserId = req.user.userId;
    // @ts-ignore
    const userRole = req.user.role;

    if (id !== requestUserId && userRole !== 'admin' && userRole !== 'system_admin') {
      return res.status(403).json({ message: '无权查看此用户的历史记录' });
    }

    const borrowings = await prisma.borrowing.findMany({
      where: { userId: id },
      include: {
        book: {
          select: {
            title: true,
            author: true,
            isbn: true
          }
        }
      },
      orderBy: { borrowDate: 'desc' }
    });

    res.json(borrowings);
  } catch (error) {
    res.status(500).json({ message: '获取借阅历史失败' });
  }
};
