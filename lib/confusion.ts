// 定向图例记忆训练系统 - 混淆矩阵算法

import { ConfusionRelation, Legend, ConfusionMatrix } from '../types';

// 创建或更新混淆关系
export function updateConfusionRelation(
  userId: string,
  fromLegendId: string,
  toLegendId: string,
  existingRelations: ConfusionRelation[]
): ConfusionRelation[] {
  // 查找现有的混淆关系
  const existingIndex = existingRelations.findIndex(
    (relation) =>
      relation.userId === userId &&
      relation.fromLegendId === fromLegendId &&
      relation.toLegendId === toLegendId
  );
  
  if (existingIndex >= 0) {
    // 更新现有关系
    const updatedRelations = [...existingRelations];
    updatedRelations[existingIndex] = {
      ...updatedRelations[existingIndex],
      errorCount: updatedRelations[existingIndex].errorCount + 1,
      lastErrorAt: new Date(),
    };
    return updatedRelations;
  } else {
    // 创建新关系
    const newRelation: ConfusionRelation = {
      id: `conf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      fromLegendId,
      toLegendId,
      errorCount: 1,
      lastErrorAt: new Date(),
    };
    return [...existingRelations, newRelation];
  }
}

// 获取图例的混淆对
export function getConfusionPairs(
  legendId: string,
  confusionRelations: ConfusionRelation[],
  legends: Legend[],
  limit: number = 3
): { legend: Legend; errorCount: number }[] {
  // 找到所有与当前图例相关的混淆关系
  const relatedConfusions = confusionRelations.filter(
    (relation) => relation.fromLegendId === legendId || relation.toLegendId === legendId
  );
  
  // 按错误次数降序排序
  relatedConfusions.sort((a, b) => b.errorCount - a.errorCount);
  
  // 取前 N 个
  const topConfusions = relatedConfusions.slice(0, limit);
  
  // 转换为包含图例信息的格式
  return topConfusions.map((confusion) => {
    const confusedLegendId = confusion.fromLegendId === legendId
      ? confusion.toLegendId
      : confusion.fromLegendId;
    
    const legend = legends.find((l) => l.id === confusedLegendId);
    
    return {
      legend: legend!,
      errorCount: confusion.errorCount,
    };
  }).filter((item) => item.legend);
}

// 生成选择题干扰项
export function generateDistractors(
  targetLegend: Legend,
  allLegends: Legend[],
  confusionRelations: ConfusionRelation[],
  count: number = 3
): Legend[] {
  // 首先从混淆关系中获取最常混淆的图例
  const confusionPairs = getConfusionPairs(
    targetLegend.id,
    confusionRelations,
    allLegends,
    count
  );
  
  const distractors: Legend[] = [];
  
  // 添加混淆图例
  for (const pair of confusionPairs) {
    if (distractors.length < count) {
      distractors.push(pair.legend);
    }
  }
  
  // 如果不够，从同标准图例中随机选择
  const sameStandardLegends = allLegends.filter(
    (legend) =>
      legend.standard === targetLegend.standard &&
      legend.id !== targetLegend.id &&
      !distractors.some((d) => d.id === legend.id)
  );
  
  while (distractors.length < count && sameStandardLegends.length > 0) {
    const randomIndex = Math.floor(Math.random() * sameStandardLegends.length);
    const randomLegend = sameStandardLegends.splice(randomIndex, 1)[0];
    distractors.push(randomLegend);
  }
  
  // 如果还不够，从所有图例中随机选择
  const remainingLegends = allLegends.filter(
    (legend) =>
      legend.id !== targetLegend.id &&
      !distractors.some((d) => d.id === legend.id)
  );
  
  while (distractors.length < count && remainingLegends.length > 0) {
    const randomIndex = Math.floor(Math.random() * remainingLegends.length);
    const randomLegend = remainingLegends.splice(randomIndex, 1)[0];
    distractors.push(randomLegend);
  }
  
  return distractors;
}

// 计算混淆风险分数
export function calculateConfusionRisk(
  legendId: string,
  confusionRelations: ConfusionRelation[]
): number {
  // 找到所有与当前图例相关的混淆关系
  const relatedConfusions = confusionRelations.filter(
    (relation) => relation.fromLegendId === legendId || relation.toLegendId === legendId
  );
  
  if (relatedConfusions.length === 0) return 0;
  
  // 计算总错误次数
  const totalErrors = relatedConfusions.reduce((sum, relation) => sum + relation.errorCount, 0);
  
  // 计算最近错误的权重（最近的错误权重更高）
  const now = new Date();
  let weightedErrors = 0;
  
  for (const confusion of relatedConfusions) {
    const daysSinceError = (now.getTime() - new Date(confusion.lastErrorAt).getTime()) / (1000 * 60 * 60 * 24);
    
    // 最近 7 天内的错误权重为 1，之后逐渐衰减
    const weight = daysSinceError <= 7 ? 1 : Math.max(0.1, 1 - (daysSinceError - 7) / 30);
    
    weightedErrors += confusion.errorCount * weight;
  }
  
  // 归一化到 0-1 范围
  // 假设最大加权错误次数为 50
  const normalizedRisk = Math.min(1, weightedErrors / 50);
  
  return normalizedRisk;
}

// 获取混淆矩阵数据（用于可视化）
export function getConfusionMatrixData(
  userId: string,
  confusionRelations: ConfusionRelation[],
  legends: Legend[],
  limit: number = 20
): ConfusionMatrix[] {
  // 筛选当前用户的混淆关系
  const userRelations = confusionRelations.filter(
    (relation) => relation.userId === userId
  );
  
  // 按错误次数降序排序
  userRelations.sort((a, b) => b.errorCount - a.errorCount);
  
  // 取前 N 个
  const topRelations = userRelations.slice(0, limit);
  
  // 转换为混淆矩阵格式
  return topRelations.map((relation) => {
    const fromLegend = legends.find((l) => l.id === relation.fromLegendId);
    const toLegend = legends.find((l) => l.id === relation.toLegendId);
    
    return {
      fromLegendId: relation.fromLegendId,
      toLegendId: relation.toLegendId,
      errorCount: relation.errorCount,
      fromLegendName: fromLegend?.nameZh || 'Unknown',
      toLegendName: toLegend?.nameZh || 'Unknown',
    };
  });
}

// 分析混淆模式
export function analyzeConfusionPatterns(
  userId: string,
  confusionRelations: ConfusionRelation[],
  legends: Legend[]
): {
  mostConfusedPairs: { from: Legend; to: Legend; count: number }[];
  confusionByStandard: { standard: string; count: number }[];
  confusionByCategory: { category: string; count: number }[];
} {
  const userRelations = confusionRelations.filter(
    (relation) => relation.userId === userId
  );
  
  // 最常混淆的图例对
  const mostConfusedPairs = userRelations
    .sort((a, b) => b.errorCount - a.errorCount)
    .slice(0, 10)
    .map((relation) => {
      const from = legends.find((l) => l.id === relation.fromLegendId);
      const to = legends.find((l) => l.id === relation.toLegendId);
      return {
        from: from!,
        to: to!,
        count: relation.errorCount,
      };
    })
    .filter((pair) => pair.from && pair.to);
  
  // 按标准统计混淆次数
  const confusionByStandard: Record<string, number> = {};
  for (const relation of userRelations) {
    const fromLegend = legends.find((l) => l.id === relation.fromLegendId);
    const toLegend = legends.find((l) => l.id === relation.toLegendId);
    
    if (fromLegend) {
      confusionByStandard[fromLegend.standard] = 
        (confusionByStandard[fromLegend.standard] || 0) + relation.errorCount;
    }
    
    if (toLegend) {
      confusionByStandard[toLegend.standard] = 
        (confusionByStandard[toLegend.standard] || 0) + relation.errorCount;
    }
  }
  
  // 按分类统计混淆次数
  const confusionByCategory: Record<string, number> = {};
  for (const relation of userRelations) {
    const fromLegend = legends.find((l) => l.id === relation.fromLegendId);
    const toLegend = legends.find((l) => l.id === relation.toLegendId);
    
    if (fromLegend) {
      confusionByCategory[fromLegend.category] = 
        (confusionByCategory[fromLegend.category] || 0) + relation.errorCount;
    }
    
    if (toLegend) {
      confusionByCategory[toLegend.category] = 
        (confusionByCategory[toLegend.category] || 0) + relation.errorCount;
    }
  }
  
  return {
    mostConfusedPairs,
    confusionByStandard: Object.entries(confusionByStandard).map(([standard, count]) => ({
      standard,
      count,
    })),
    confusionByCategory: Object.entries(confusionByCategory).map(([category, count]) => ({
      category,
      count,
    })),
  };
}