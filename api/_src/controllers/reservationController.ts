import { Request, Response } from 'express';
import prisma from '../prisma.js';

// 创建预约
export const createReservation = async (req: Request, res: Response) => {
  try {
    const { bookId } = req.body;
    // @ts-ignore
    const userId = req.user.userId;

    // 1. 检查图书状态
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return res.status(404).json({ message: '图书不存在' });

    // 只有库存为0时才需要预约
    if (book.availableCopies > 0) {
      return res.status(400).json({ message: '该图书尚有库存，可直接借阅' });
    }

    // 2. 检查是否已经预约过
    const existingReservation = await prisma.reservation.findFirst({
      where: {
        userId,
        bookId,
        status: 'active'
      }
    });
    if (existingReservation) {
      return res.status(400).json({ message: '您已预约过该图书' });
    }

    // 3. 计算队列位置
    const queueCount = await prisma.reservation.count({
      where: {
        bookId,
        status: 'active'
      }
    });

    // 4. 创建预约
    const expireDate = new Date();
    expireDate.setDate(expireDate.getDate() + 7); // 预约有效期7天

    const reservation = await prisma.reservation.create({
      data: {
        userId,
        bookId,
        expireDate,
        queuePosition: queueCount + 1,
        status: 'active'
      }
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: '预约失败' });
  }
};

// 取消预约
export const cancelReservation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.user.userId;

    const reservation = await prisma.reservation.findUnique({ where: { id } });
    if (!reservation) {
      return res.status(404).json({ message: '预约记录不存在' });
    }

    if (reservation.userId !== userId) {
      return res.status(403).json({ message: '只能取消自己的预约' });
    }

    if (reservation.status !== 'active') {
      return res.status(400).json({ message: '预约已失效或已完成' });
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status: 'cancelled' }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: '取消预约失败' });
  }
};

// 获取我的预约
export const getMyReservations = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const userId = req.user.userId;
    
    const reservations = await prisma.reservation.findMany({
      where: { userId },
      include: {
        book: {
          select: {
            title: true,
            author: true,
            isbn: true,
            coverImage: true
          }
        }
      },
      orderBy: { reservationDate: 'desc' }
    });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: '获取预约记录失败' });
  }
};
