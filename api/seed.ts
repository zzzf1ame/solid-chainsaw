import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. 创建管理员
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@library.com',
      passwordHash,
      name: '系统管理员',
      role: 'system_admin'
    }
  });
  console.log('Admin created:', admin.username);

  // 2. 创建分类
  const categoriesData = [
    { name: '文学', description: '小说、散文、诗歌', sortOrder: 1 },
    { name: '科技', description: '计算机、工程', sortOrder: 2 },
    { name: '历史', description: '历史、传记', sortOrder: 3 }
  ];

  const categories = [];
  for (const cat of categoriesData) {
    const category = await prisma.category.create({
      data: cat
    });
    categories.push(category);
  }
  console.log('Categories created:', categories.length);

  // 3. 创建图书
  const booksData = [
    {
      isbn: '9787536692930',
      title: '三体',
      author: '刘慈欣',
      publisher: '重庆出版社',
      totalCopies: 5,
      description: '文化大革命如火如荼进行的同时，军方探寻外星文明的绝秘计划“红岸工程”取得了突破性进展...',
      categoryId: categories[0].id
    },
    {
      isbn: '9787111558422',
      title: 'Java编程思想',
      author: 'Bruce Eckel',
      publisher: '机械工业出版社',
      totalCopies: 3,
      description: '本书赢得了全球程序员的广泛赞誉...',
      categoryId: categories[1].id
    }
  ];

  for (const book of booksData) {
    await prisma.book.create({
      data: {
        ...book,
        availableCopies: book.totalCopies
      }
    });
  }
  console.log('Books created:', booksData.length);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
