// 定向图例记忆训练系统 - 数据库连接

import { PrismaClient } from '@prisma/client';

// 全局 Prisma 客户端实例
let prisma: PrismaClient;

// 在开发环境中，使用全局变量避免热重载时创建多个连接
if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // 在开发环境中，使用全局变量
  if (!(global as any).prisma) {
    (global as any).prisma = new PrismaClient();
  }
  prisma = (global as any).prisma;
}

export default prisma;

// 数据库操作封装

// 用户相关操作
export const userOperations = {
  // 创建用户
  async create(email: string, name?: string) {
    return prisma.user.create({
      data: { email, name },
    });
  },
  
  // 获取用户
  async getByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },
  
  // 获取用户统计
  async getStats(userId: string) {
    return prisma.userLegendStats.findMany({
      where: { userId },
      include: { legend: true },
    });
  },
};

// 图例相关操作
export const legendOperations = {
  // 获取所有图例
  async getAll() {
    return prisma.legend.findMany({
      orderBy: { code: 'asc' },
    });
  },
  
  // 按标准获取图例
  async getByStandard(standard: string) {
    return prisma.legend.findMany({
      where: { standard },
      orderBy: { code: 'asc' },
    });
  },
  
  // 搜索图例
  async search(query: string) {
    return prisma.legend.findMany({
      where: {
        OR: [
          { nameZh: { contains: query, mode: 'insensitive' } },
          { nameEn: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
    });
  },
  
  // 获取单个图例
  async getById(id: string) {
    return prisma.legend.findUnique({
      where: { id },
    });
  },
  
  // 批量创建图例
  async createMany(legends: any[]) {
    return prisma.legend.createMany({
      data: legends,
      skipDuplicates: true,
    });
  },
};

// 训练相关操作
export const trainingOperations = {
  // 创建训练会话
  async createSession(userId: string, mode: string) {
    return prisma.trainingSession.create({
      data: { userId, mode },
    });
  },
  
  // 添加训练记录
  async addRecord(sessionId: string, record: any) {
    return prisma.trainingRecord.create({
      data: { sessionId, ...record },
    });
  },
  
  // 结束训练会话
  async endSession(sessionId: string, stats: any) {
    return prisma.trainingSession.update({
      where: { id: sessionId },
      data: {
        endedAt: new Date(),
        ...stats,
      },
    });
  },
  
  // 获取用户训练历史
  async getHistory(userId: string, limit: number = 10) {
    return prisma.trainingSession.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: limit,
      include: { records: true },
    });
  },
};

// 混淆关系操作
export const confusionOperations = {
  // 获取用户混淆关系
  async getRelations(userId: string) {
    return prisma.confusionRelation.findMany({
      where: { userId },
      include: {
        fromLegend: true,
        toLegend: true,
      },
    });
  },
  
  // 创建或更新混淆关系
  async upsert(userId: string, fromLegendId: string, toLegendId: string) {
    return prisma.confusionRelation.upsert({
      where: {
        userId_fromLegendId_toLegendId: {
          userId,
          fromLegendId,
          toLegendId,
        },
      },
      update: {
        errorCount: { increment: 1 },
        lastErrorAt: new Date(),
      },
      create: {
        userId,
        fromLegendId,
        toLegendId,
        errorCount: 1,
      },
    });
  },
};

// 用户图例统计操作
export const statsOperations = {
  // 获取或创建用户图例统计
  async getOrCreate(userId: string, legendId: string) {
    let stats = await prisma.userLegendStats.findUnique({
      where: {
        userId_legendId: {
          userId,
          legendId,
        },
      },
    });
    
    if (!stats) {
      stats = await prisma.userLegendStats.create({
        data: {
          userId,
          legendId,
          confidence: 0,
          recognitionScore: 0,
          recallScore: 0,
          automaticityScore: 0,
          confusionRisk: 0,
        },
      });
    }
    
    return stats;
  },
  
  // 更新用户图例统计
  async update(userId: string, legendId: string, data: any) {
    return prisma.userLegendStats.update({
      where: {
        userId_legendId: {
          userId,
          legendId,
        },
      },
      data,
    });
  },
  
  // 获取用户所有图例统计
  async getAll(userId: string) {
    return prisma.userLegendStats.findMany({
      where: { userId },
      include: { legend: true },
    });
  },
};

// 收藏操作
export const favoriteOperations = {
  // 添加收藏
  async add(userId: string, legendId: string) {
    return prisma.favorite.create({
      data: { userId, legendId },
    });
  },
  
  // 移除收藏
  async remove(userId: string, legendId: string) {
    return prisma.favorite.delete({
      where: {
        userId_legendId: {
          userId,
          legendId,
        },
      },
    });
  },
  
  // 获取用户收藏
  async getAll(userId: string) {
    return prisma.favorite.findMany({
      where: { userId },
      include: { legend: true },
    });
  },
  
  // 检查是否已收藏
  async isFavorited(userId: string, legendId: string) {
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_legendId: {
          userId,
          legendId,
        },
      },
    });
    return !!favorite;
  },
};