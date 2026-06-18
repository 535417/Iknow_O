// 定向图例记忆训练系统 - 置信度计算

import { UserLegendStats, TrainingMode } from '../types';

// 置信度计算权重
const CONFIDENCE_WEIGHTS = {
  recognition: 0.4,
  recall: 0.3,
  automaticity: 0.2,
  confusionRisk: 0.1,
};

// 计算综合置信度
export function calculateConfidence(stats: UserLegendStats): number {
  const {
    recognitionScore,
    recallScore,
    automaticityScore,
    confusionRisk,
  } = stats;
  
  // 综合置信度 = 各维度加权平均 - 混淆风险惩罚
  const confidence = 
    (recognitionScore * CONFIDENCE_WEIGHTS.recognition) +
    (recallScore * CONFIDENCE_WEIGHTS.recall) +
    (automaticityScore * CONFIDENCE_WEIGHTS.automaticity) -
    (confusionRisk * CONFIDENCE_WEIGHTS.confusionRisk * 100);
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, confidence));
}

// 更新识别分数（选择题模式）
export function updateRecognitionScore(
  currentScore: number,
  isCorrect: boolean,
  reactionTime: number,
  totalAttempts: number
): number {
  // 权重：最近的表现权重更高
  const recentWeight = 0.3;
  const historicalWeight = 0.7;
  
  // 计算本次得分
  let currentPerformance = 0;
  
  if (isCorrect) {
    // 基础分 60
    currentPerformance = 60;
    
    // 反应时间奖励
    if (reactionTime < 500) {
      currentPerformance += 30; // 极快
    } else if (reactionTime < 1000) {
      currentPerformance += 20; // 很快
    } else if (reactionTime < 2000) {
      currentPerformance += 10; // 正常
    } else if (reactionTime < 3000) {
      currentPerformance += 5;  // 稍慢
    }
    // > 3000ms 没有额外奖励
  } else {
    // 错误扣分
    currentPerformance = 0;
    
    // 反应时间惩罚（犹豫太久反而扣更多）
    if (reactionTime > 3000) {
      currentPerformance -= 10;
    }
  }
  
  // 计算新分数
  const newScore = currentScore * historicalWeight + currentPerformance * recentWeight;
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, newScore));
}

// 更新回忆分数（翻转卡模式）
export function updateRecallScore(
  currentScore: number,
  userRating: 'correct' | 'fuzzy' | 'wrong',
  totalAttempts: number
): number {
  // 权重：最近的表现权重更高
  const recentWeight = 0.3;
  const historicalWeight = 0.7;
  
  // 计算本次得分
  let currentPerformance = 0;
  
  switch (userRating) {
    case 'correct':
      currentPerformance = 80; // 完全正确
      break;
    case 'fuzzy':
      currentPerformance = 40; // 模糊记得
      break;
    case 'wrong':
      currentPerformance = 0;  // 完全不会
      break;
  }
  
  // 计算新分数
  const newScore = currentScore * historicalWeight + currentPerformance * recentWeight;
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, newScore));
}

// 更新自动化分数（闪卡模式）
export function updateAutomaticityScore(
  currentScore: number,
  isCorrect: boolean,
  reactionTime: number,
  totalAttempts: number
): number {
  // 权重：最近的表现权重更高
  const recentWeight = 0.4; // 自动化分数对最近表现更敏感
  const historicalWeight = 0.6;
  
  // 计算本次得分
  let currentPerformance = 0;
  
  if (isCorrect) {
    // 基础分 50
    currentPerformance = 50;
    
    // 反应时间是自动化的核心指标
    if (reactionTime < 300) {
      currentPerformance += 45; // 秒认
    } else if (reactionTime < 500) {
      currentPerformance += 35; // 很快
    } else if (reactionTime < 1000) {
      currentPerformance += 20; // 正常
    } else if (reactionTime < 1500) {
      currentPerformance += 10; // 稍慢
    } else {
      // > 1500ms 认为不是自动化
      currentPerformance += 0;
    }
  } else {
    // 错误
    currentPerformance = 0;
    
    // 反应时间越长，扣分越多
    if (reactionTime > 1500) {
      currentPerformance -= 10;
    }
  }
  
  // 计算新分数
  const newScore = currentScore * historicalWeight + currentPerformance * recentWeight;
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, newScore));
}

// 更新混淆风险
export function updateConfusionRisk(
  currentRisk: number,
  isConfused: boolean,
  confusionCount: number
): number {
  // 权重：最近的表现权重更高
  const recentWeight = 0.3;
  const historicalWeight = 0.7;
  
  // 计算本次风险
  let currentRiskValue = 0;
  
  if (isConfused) {
    // 混淆次数越多，风险越高
    currentRiskValue = Math.min(100, confusionCount * 10);
  } else {
    // 正确识别降低风险
    currentRiskValue = Math.max(0, currentRisk - 5);
  }
  
  // 计算新风险
  const newRisk = currentRisk * historicalWeight + currentRiskValue * recentWeight;
  
  // 确保在 0-100 范围内
  return Math.max(0, Math.min(100, newRisk));
}

// 更新用户图例统计
export function updateUserLegendStats(
  stats: UserLegendStats,
  isCorrect: boolean,
  reactionTime: number,
  mode: TrainingMode,
  userRating?: 'correct' | 'fuzzy' | 'wrong',
  confusionCount?: number
): UserLegendStats {
  const newStats = { ...stats };
  
  // 更新总尝试次数和正确次数
  newStats.totalAttempts += 1;
  if (isCorrect) {
    newStats.correctAttempts += 1;
  }
  
  // 更新最后访问时间
  newStats.lastSeenAt = new Date();
  
  // 根据训练模式更新相应分数
  switch (mode) {
    case 'recognition':
      newStats.recognitionScore = updateRecognitionScore(
        stats.recognitionScore,
        isCorrect,
        reactionTime,
        stats.totalAttempts
      );
      break;
      
    case 'recall':
      if (userRating) {
        newStats.recallScore = updateRecallScore(
          stats.recallScore,
          userRating,
          stats.totalAttempts
        );
      }
      break;
      
    case 'speed':
      newStats.automaticityScore = updateAutomaticityScore(
        stats.automaticityScore,
        isCorrect,
        reactionTime,
        stats.totalAttempts
      );
      break;
  }
  
  // 更新混淆风险（如果提供了混淆次数）
  if (confusionCount !== undefined) {
    newStats.confusionRisk = updateConfusionRisk(
      stats.confusionRisk,
      !isCorrect,
      confusionCount
    );
  }
  
  // 重新计算综合置信度
  newStats.confidence = calculateConfidence(newStats);
  
  return newStats;
}

// 初始化用户图例统计
export function initializeUserLegendStats(
  userId: string,
  legendId: string
): UserLegendStats {
  return {
    id: `stats_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    legendId,
    confidence: 0,
    recognitionScore: 0,
    recallScore: 0,
    automaticityScore: 0,
    confusionRisk: 0,
    lastSeenAt: null,
    totalAttempts: 0,
    correctAttempts: 0,
  };
}

// 计算准确率
export function calculateAccuracy(correctAttempts: number, totalAttempts: number): number {
  if (totalAttempts === 0) return 0;
  return (correctAttempts / totalAttempts) * 100;
}

// 计算学习进度
export function calculateLearningProgress(
  stats: UserLegendStats
): {
  stage: 'unmastered' | 'fuzzy' | 'proficient' | 'automated';
  progress: number; // 0-100
} {
  const { confidence } = stats;
  
  let stage: 'unmastered' | 'fuzzy' | 'proficient' | 'automated';
  let progress: number;
  
  if (confidence < 40) {
    stage = 'unmastered';
    progress = confidence / 40 * 100;
  } else if (confidence < 70) {
    stage = 'fuzzy';
    progress = (confidence - 40) / 30 * 100;
  } else if (confidence < 90) {
    stage = 'proficient';
    progress = (confidence - 70) / 20 * 100;
  } else {
    stage = 'automated';
    progress = (confidence - 90) / 10 * 100;
  }
  
  return { stage, progress: Math.min(100, Math.max(0, progress)) };
}

// 计算学习效率
export function calculateLearningEfficiency(
  stats: UserLegendStats
): {
  efficiency: number; // 0-100
  trend: 'improving' | 'stable' | 'declining';
} {
  const { confidence, totalAttempts, correctAttempts } = stats;
  
  // 基础效率 = 准确率
  const accuracy = calculateAccuracy(correctAttempts, totalAttempts);
  
  // 学习效率 = 准确率 * 置信度提升速度
  // 这里简化为准确率 * 置信度
  const efficiency = (accuracy * confidence) / 100;
  
  // 趋势判断（简化版）
  let trend: 'improving' | 'stable' | 'declining';
  
  if (confidence > 70 && accuracy > 80) {
    trend = 'improving';
  } else if (confidence < 30 && accuracy < 50) {
    trend = 'declining';
  } else {
    trend = 'stable';
  }
  
  return { efficiency, trend };
}