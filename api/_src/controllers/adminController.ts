import { Request, Response } from 'express';
import prisma from '../prisma.js';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalBooks,
      totalUsers,
      activeBorrowings,
      overdueBorrowings,
      topBooks,
      recentLogs
    ] = await prisma.$transaction([
      // 1. 馆藏图书总数
      prisma.book.count(),
      // 2. 注册用户总数
      prisma.user.count({ where: { role: 'reader' } }),
      // 3. 当前借阅中
      prisma.borrowing.count({ where: { status: 'active' } }),
      // 4. 逾期未还
      prisma.borrowing.count({ where: { status: 'overdue' } }),
      // 5. 热门借阅排行 (Top 5)
      prisma.book.findMany({
        take: 5,
        orderBy: { borrowings: { _count: 'desc' } },
        select: {
          id: true,
          title: true,
          author: true,
          _count: { select: { borrowings: true } }
        }
      }),
      // 6. 近期动态
      prisma.userLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } }
      })
    ]);

    res.json({
      totalBooks,
      totalUsers,
      activeBorrowings,
      overdueBorrowings,
      topBooks: topBooks.map(book => ({
        ...book,
        borrowCount: book._count.borrowings
      })),
      recentLogs
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: '获取仪表盘数据失败' });
  }
};
