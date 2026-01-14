import { Request, Response } from 'express';
import prisma from '../prisma.js';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: { children: true },
      where: { parentId: null }, // 只获取顶级分类，子分类通过 include 获取
      orderBy: { sortOrder: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: '获取分类失败' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, parentId, description, sortOrder } = req.body;
    const category = await prisma.category.create({
      data: {
        name,
        parentId,
        description,
        sortOrder: sortOrder || 0
      }
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: '创建分类失败' });
  }
};
