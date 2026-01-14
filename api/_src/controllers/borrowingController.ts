import { Request, Response } from 'express';
import prisma from '../prisma.js';

// 借书
export const borrowBook = async (req: Request, res: Response) => {
  try {
    const { bookId } = req.body;
    // @ts-ignore
    const userId = req.user.userId;

    // 1. 检查用户状态和信用分
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: '用户不存在' });
    
    if (user.status !== 'active') {
      return res.status(403).json({ message: '您的账户已被冻结或禁用，无法借阅' });
    }
    
    if (user.creditScore < 60) {
      return res.status(403).json({ message: '您的信用分低于60分，已被限制借阅' });
    }

    // 2. 检查图书是否存在且有库存
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: '图书库存不足' });
    }

    // 3. 检查用户是否有逾期未还的图书
    const overdueBooks = await prisma.borrowing.count({
      where: {
        userId,
        status: 'overdue'
      }
    });
    if (overdueBooks > 0) {
      return res.status(400).json({ message: '您有逾期未还的图书，请先归还' });
    }

    // 4. 开启事务：创建借阅记录并减少库存
    const borrowing = await prisma.$transaction(async (tx) => {
      // 减少库存
      await tx.book.update({
        where: { id: bookId },
        data: { availableCopies: { decrement: 1 } }
      });

      // 创建借阅记录
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30); // 默认借阅30天

      // 如果有预约，更新预约状态为fulfilled (简单逻辑，实际可能需要匹配特定预约)
      // 这里简化处理，假设用户直接借阅，如果他有该书的有效预约，则标记完成
      const reservation = await tx.reservation.findFirst({
        where: {
          userId,
          bookId,
          status: 'active'
        }
      });
      
      if (reservation) {
        await tx.reservation.update({
          where: { id: reservation.id },
          data: { status: 'fulfilled' }
        });
      }

      return await tx.borrowing.create({
        data: {
          userId,
          bookId,
          dueDate,
          status: 'active'
        }
      });
    });

    res.status(201).json(borrowing);
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({ message: '借阅失败' });
  }
};

// 还书
export const returnBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // borrowing id
    // @ts-ignore
    const userId = req.user.userId;
    // @ts-ignore
    const userRole = req.user.role;

    const borrowing = await prisma.borrowing.findUnique({ where: { id } });
    if (!borrowing) {
      return res.status(404).json({ message: '借阅记录不存在' });
    }

    // 只能归还自己的书，除非是管理员
    if (borrowing.userId !== userId && userRole !== 'admin' && userRole !== 'system_admin') {
      return res.status(403).json({ message: '无权操作此记录' });
    }

    if (borrowing.status === 'returned') {
      return res.status(400).json({ message: '图书已归还' });
    }

    // 计算逾期罚款和信用分扣除
    const now = new Date();
    let status = 'returned';
    let fineAmount = 0;
    let creditScoreChange = 0;

    if (now > borrowing.dueDate) {
      status = 'overdue'; // 实际上是归还了，但有过逾期记录，或者状态字段可以只标识当前状态
      // 这里我们保持 status 为 returned，但在 fineAmount 记录罚款
      const diffTime = Math.abs(now.getTime() - borrowing.dueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineAmount = diffDays * 1; // 每天1元罚款
      creditScoreChange = -5; // 逾期一次扣5分
    } else {
      creditScoreChange = 1; // 按时归还加1分（可选）
    }

    await prisma.$transaction(async (tx) => {
      // 更新借阅状态
      await tx.borrowing.update({
        where: { id },
        data: {
          status: 'returned',
          returnDate: now,
          fineAmount
        }
      });

      // 增加库存
      await tx.book.update({
        where: { id: borrowing.bookId },
        data: { availableCopies: { increment: 1 } }
      });

      // 更新用户信用分
      if (creditScoreChange !== 0) {
        await tx.user.update({
          where: { id: borrowing.userId },
          data: { creditScore: { increment: creditScoreChange } }
        });
      }
    });

    res.json({ message: '归还成功', fineAmount, creditScoreChange });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: '归还失败' });
  }
};

// 续借
export const renewBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user.userId;

    const borrowing = await prisma.borrowing.findUnique({ where: { id } });
    if (!borrowing) {
      return res.status(404).json({ message: '借阅记录不存在' });
    }

    if (borrowing.userId !== userId) {
      return res.status(403).json({ message: '只能续借自己的图书' });
    }

    if (borrowing.status === 'returned') {
      return res.status(400).json({ message: '图书已归还，无法续借' });
    }

    if (borrowing.renewCount >= 1) {
      return res.status(400).json({ message: '每本书只能续借一次' });
    }
    
    // 检查是否已逾期
    if (new Date() > borrowing.dueDate) {
       return res.status(400).json({ message: '图书已逾期，无法续借，请尽快归还' });
    }

    // 延长30天
    const newDueDate = new Date(borrowing.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 30);

    const updatedBorrowing = await prisma.borrowing.update({
      where: { id },
      data: {
        dueDate: newDueDate,
        renewCount: { increment: 1 },
        status: 'renewed'
      }
    });

    res.json(updatedBorrowing);
  } catch (error) {
    res.status(500).json({ message: '续借失败' });
  }
};

// 获取我的借阅记录
export const getMyBorrowings = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const userId = req.user.userId;
    const status = req.query.status as string;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const borrowings = await prisma.borrowing.findMany({
      where,
      include: { book: true },
      orderBy: { borrowDate: 'desc' }
    });

    res.json(borrowings);
  } catch (error) {
    res.status(500).json({ message: '获取借阅记录失败' });
  }
};

// 获取所有借阅记录 (管理员)
export const getAllBorrowings = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;
    const userId = req.query.userId as string;
    const isbn = req.query.isbn as string;

    const where: any = {};
    if (status) where.status = status;
    if (userId) where.userId = userId;
    if (isbn) where.book = { isbn: { contains: isbn } };

    const [total, borrowings] = await prisma.$transaction([
      prisma.borrowing.count({ where }),
      prisma.borrowing.findMany({
        where,
        skip,
        take: limit,
        include: {
          book: {
             select: { title: true, isbn: true }
          },
          user: {
             select: { username: true, name: true }
          }
        },
        orderBy: { borrowDate: 'desc' }
      })
    ]);

    res.json({
      data: borrowings,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: '获取所有借阅记录失败' });
  }
};
