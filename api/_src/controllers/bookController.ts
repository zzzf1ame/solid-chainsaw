import { Request, Response } from 'express';
import prisma from '../prisma.js';

// 获取图书列表 (支持分页和搜索)
export const getBooks = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search as string;
    const categoryId = req.query.categoryId as string;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search } }, // SQLite 不支持 mode: 'insensitive'，如果是 PostgreSQL 可以加
        { author: { contains: search } },
        { isbn: { contains: search } }
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [total, books] = await prisma.$transaction([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { category: true },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.json({
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: '获取图书列表失败' });
  }
};

// 获取单本图书详情
export const getBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const book = await prisma.book.findUnique({
      where: { id },
      include: { category: true }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: '获取图书详情失败' });
  }
};

// 创建图书 (管理员)
export const createBook = async (req: Request, res: Response) => {
  try {
    const { isbn, title, author, publisher, categoryId, totalCopies, description, location, coverImage } = req.body;

    // 检查 ISBN 是否存在
    const existingBook = await prisma.book.findUnique({ where: { isbn } });
    if (existingBook) {
      return res.status(400).json({ message: '该 ISBN 的图书已存在' });
    }

    const book = await prisma.book.create({
      data: {
        isbn,
        title,
        author,
        publisher,
        categoryId,
        totalCopies: parseInt(totalCopies),
        availableCopies: parseInt(totalCopies), // 初始可用数量等于总数
        description,
        location,
        coverImage
      }
    });

    res.status(201).json(book);
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: '创建图书失败' });
  }
};

// 更新图书 (管理员)
export const updateBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, author, publisher, categoryId, description, location, status, coverImage } = req.body;

    const book = await prisma.book.update({
      where: { id },
      data: {
        title,
        author,
        publisher,
        categoryId,
        description,
        location,
        status,
        coverImage
      }
    });

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: '更新图书失败' });
  }
};

// 删除图书 (管理员)
export const deleteBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否有借阅记录
    const borrowingCount = await prisma.borrowing.count({
      where: { bookId: id }
    });

    if (borrowingCount > 0) {
      return res.status(400).json({ message: '该图书有借阅记录，无法删除' });
    }

    await prisma.book.delete({ where: { id } });
    res.json({ message: '图书删除成功' });
  } catch (error) {
    res.status(500).json({ message: '删除图书失败' });
  }
};
