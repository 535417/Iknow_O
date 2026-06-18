// 定向图例记忆训练系统 - 数据库种子文件

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('开始数据库种子...');
  
  // 1. 读取种子数据
  const seedDataPath = path.join(__dirname, 'seed-data.json');
  const seedData = JSON.parse(fs.readFileSync(seedDataPath, 'utf-8'));
  
  console.log(`读取到 ${seedData.length} 条图例数据`);
  
  // 2. 批量创建图例
  const result = await prisma.legend.createMany({
    data: seedData,
    skipDuplicates: true,
  });
  
  console.log(`成功创建 ${result.count} 条图例`);
  
  // 3. 创建默认用户（用于测试）
  const defaultUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: '测试用户',
    },
  });
  
  console.log(`默认用户: ${defaultUser.email}`);
  
  // 4. 为默认用户创建图例统计
  const legends = await prisma.legend.findMany();
  
  for (const legend of legends) {
    await prisma.userLegendStats.upsert({
      where: {
        userId_legendId: {
          userId: defaultUser.id,
          legendId: legend.id,
        },
      },
      update: {},
      create: {
        userId: defaultUser.id,
        legendId: legend.id,
        confidence: 0,
        recognitionScore: 0,
        recallScore: 0,
        automaticityScore: 0,
        confusionRisk: 0,
      },
    });
  }
  
  console.log(`为用户创建了 ${legends.length} 条图例统计`);
  
  // 5. 创建学习配置
  await prisma.learningConfig.upsert({
    where: { userId: defaultUser.id },
    update: {},
    create: {
      userId: defaultUser.id,
      recognitionWeight: 0.4,
      recallWeight: 0.3,
      automaticityWeight: 0.2,
      confusionWeight: 0.1,
      timeWeight: 0.1,
      dailyGoal: 20,
    },
  });
  
  console.log('数据库种子完成！');
}

main()
  .catch((e) => {
    console.error('种子失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });