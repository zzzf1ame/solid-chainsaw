import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Updating book covers...');

  // 1. Update Three Body Problem
  await prisma.book.updateMany({
    where: { title: { contains: '三体' } },
    data: {
      coverImage: 'https://coreva-normal.trae.ai/api/ide/v1/text_to_image?prompt=Three%20Body%20Problem%20book%20cover%2C%20sci-fi%20masterpiece%2C%20cosmic%20background%2C%20pendulum%20concept%2C%20mysterious%20atmosphere%2C%20cinematic%20lighting%2C%20high%20detail%2C%208k%20resolution&image_size=portrait_4_3'
    }
  });

  // 2. Update Java Thinking
  await prisma.book.updateMany({
    where: { title: { contains: 'Java' } },
    data: {
      coverImage: 'https://coreva-normal.trae.ai/api/ide/v1/text_to_image?prompt=Thinking%20in%20Java%20book%20cover%2C%20computer%20science%20classic%2C%20abstract%20geometric%20patterns%2C%20orange%20and%20white%20theme%2C%20clean%20minimalist%20design%2C%20professional%20tech%20book&image_size=portrait_4_3'
    }
  });

  console.log('Covers updated successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
