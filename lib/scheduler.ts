// 定向图例记忆训练系统 - 训练调度算法

import { Legend, UserLegendStats, ConfusionRelation, TrainingPriority, LearningStage } from '../types';

// 默认权重配置
const DEFAULT_WEIGHTS = {
  confusionRisk: 0.4,
  uncertainty: 0.3,
  lowAutomaticity: 0.2,
  timeSinceLastSeen: 0.1,
};

// 计算不确定性
function calculateUncertainty(stats: UserLegendStats): number {
  // 不确定性 = 1 - 置信度
  return 1 - (stats.confidence / 100);
}

// 计算低自动化程度
function calculateLowAutomaticity(stats: UserLegendStats): number {
  // 低自动化 = 1 - 自动化分数
  return 1 - (stats.automaticityScore / 100);
}

// 计算时间因素
function calculateTimeFactor(stats: UserLegendStats): number {
  if (!stats.lastSeenAt) return 1; // 从未见过，最高优先级
  
  const now = new Date();
  const lastSeen = new Date(stats.lastSeenAt);
  const hoursSinceLastSeen = (now.getTime() - lastSeen.getTime()) / (1000 * 60 * 60);
  
  // 使用对数衰减，避免长时间未见导致权重过高
  // 但注意：这不是纯时间衰减，而是作为辅助因素
  const timeFactor = Math.min(1, Math.log(hoursSinceLastSeen + 1) / 24);
  
  return timeFactor;
}

// 计算混淆风险
function calculateConfusionRisk(
  userId: string,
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
  
  // 归一化到 0-1 范围
  // 假设最大错误次数为 100
  const normalizedRisk = Math.min(1, totalErrors / 100);
  
  return normalizedRisk;
}

// 计算单个图例的训练优先级
export function calculateLegendPriority(
  legend: Legend,
  stats: UserLegendStats,
  confusionRelations: ConfusionRelation[],
  weights = DEFAULT_WEIGHTS
): TrainingPriority {
  const confusionRisk = calculateConfusionRisk(stats.userId, legend.id, confusionRelations);
  const uncertainty = calculateUncertainty(stats);
  const lowAutomaticity = calculateLowAutomaticity(stats);
  const timeSinceLastSeen = calculateTimeFactor(stats);
  
  const priorityScore = 
    confusionRisk * weights.confusionRisk +
    uncertainty * weights.uncertainty +
    lowAutomaticity * weights.lowAutomaticity +
    timeSinceLastSeen * weights.timeSinceLastSeen;
  
  return {
    legendId: legend.id,
    priorityScore,
    confusionRisk,
    uncertainty,
    lowAutomaticity,
    timeSinceLastSeen,
  };
}

// 获取学习阶段
export function getLearningStage(confidence: number): LearningStage {
  if (confidence < 40) return 'unmastered';
  if (confidence < 70) return 'fuzzy';
  if (confidence < 90) return 'proficient';
  return 'automated';
}

// 推荐训练模式
export function recommendTrainingMode(stage: LearningStage): string {
  switch (stage) {
    case 'unmastered':
      return 'recognition'; // 选择题
    case 'fuzzy':
      return 'recall'; // 翻转卡
    case 'proficient':
      return 'speed'; // 闪卡
    case 'automated':
      return 'speed'; // 闪卡（低频）
    default:
      return 'recognition';
  }
}

// 批量计算训练优先级并排序
export function calculateTrainingQueue(
  legends: Legend[],
  statsMap: Map<string, UserLegendStats>,
  confusionRelations: ConfusionRelation[],
  limit: number = 20
): TrainingPriority[] {
  const priorities: TrainingPriority[] = [];
  
  for (const legend of legends) {
    const stats = statsMap.get(legend.id);
    if (!stats) {
      // 没有统计信息的图例，给予最高优先级
      priorities.push({
        legendId: legend.id,
        priorityScore: 1,
        confusionRisk: 0,
        uncertainty: 1,
        lowAutomaticity: 1,
        timeSinceLastSeen: 1,
      });
      continue;
    }
    
    const priority = calculateLegendPriority(legend, stats, confusionRelations);
    priorities.push(priority);
  }
  
  // 按优先级降序排序
  priorities.sort((a, b) => b.priorityScore - a.priorityScore);
  
  // 返回指定数量的图例
  return priorities.slice(0, limit);
}

// 根据学习阶段筛选图例
export function filterLegendsByStage(
  legends: Legend[],
  statsMap: Map<string, UserLegendStats>,
  stage: LearningStage
): Legend[] {
  return legends.filter((legend) => {
    const stats = statsMap.get(legend.id);
    if (!stats) return stage === 'unmastered';
    
    const currentStage = getLearningStage(stats.confidence);
    return currentStage === stage;
  });
}

// 获取弱点图例
export function getWeakLegends(
  legends: Legend[],
  statsMap: Map<string, UserLegendStats>,
  confusionRelations: ConfusionRelation[],
  limit: number = 5
): Legend[] {
  const priorities = calculateTrainingQueue(legends, statsMap, confusionRelations, limit);
  
  return priorities.map((priority) => {
    const legend = legends.find((l) => l.id === priority.legendId);
    return legend!;
  }).filter(Boolean);
}

// 计算每日推荐数量
export function calculateDailyRecommendation(
  totalLegends: number,
  masteredLegends: number,
  dailyGoal: number = 20
): number {
  const unmasteredRatio = 1 - (masteredLegends / totalLegends);
  
  // 未掌握比例越高，每日推荐数量越多
  const baseRecommendation = Math.ceil(dailyGoal * unmasteredRatio);
  
  // 确保最少推荐 5 个，最多推荐 40 个
  return Math.max(5, Math.min(40, baseRecommendation));
}

// 更新置信度
export function updateConfidence(
  currentConfidence: number,
  isCorrect: boolean,
  reactionTime: number,
  mode: string
): number {
  let confidenceChange = 0;
  
  if (mode === 'recognition') {
    // 选择题模式
    if (isCorrect) {
      confidenceChange = 2;
      // 反应时间越快，增加越多
      if (reactionTime < 1000) confidenceChange += 1;
      if (reactionTime < 500) confidenceChange += 1;
    } else {
      confidenceChange = -3;
    }
  } else if (mode === 'recall') {
    // 翻转卡模式
    // 这里需要根据用户自评来调整
    // 暂时使用简单的正确/错误逻辑
    confidenceChange = isCorrect ? 3 : -2;
  } else if (mode === 'speed') {
    // 闪卡模式
    if (isCorrect) {
      confidenceChange = 1;
      if (reactionTime < 500) confidenceChange += 2;
      else if (reactionTime < 1000) confidenceChange += 1;
    } else {
      confidenceChange = -2;
    }
  }
  
  const newConfidence = currentConfidence + confidenceChange;
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, newConfidence));
}