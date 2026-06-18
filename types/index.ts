// 定向图例记忆训练系统 - 类型定义

// 图例标准类型
export type LegendStandard = 'isom2017' | 'issprom2019' | 'iscd2018';

// 图例基础信息
export interface Legend {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  description: string;
  iconPath: string;
  standard: LegendStandard;
  category: string;
  tags: string[];
}

// 用户图例统计
export interface UserLegendStats {
  id: string;
  userId: string;
  legendId: string;
  confidence: number; // 0-100
  recognitionScore: number;
  recallScore: number;
  automaticityScore: number;
  confusionRisk: number;
  lastSeenAt: Date;
  totalAttempts: number;
  correctAttempts: number;
}

// 混淆关系
export interface ConfusionRelation {
  id: string;
  userId: string;
  fromLegendId: string;
  toLegendId: string;
  errorCount: number;
  lastErrorAt: Date;
}

// 训练模式
export type TrainingMode = 'recognition' | 'recall' | 'speed';

// 训练会话
export interface TrainingSession {
  id: string;
  userId: string;
  mode: TrainingMode;
  startedAt: Date;
  endedAt?: Date;
  totalQuestions: number;
  correctAnswers: number;
  averageReactionTime: number;
}

// 训练记录
export interface TrainingRecord {
  id: string;
  sessionId: string;
  legendId: string;
  isCorrect: boolean;
  reactionTime: number; // 毫秒
  userRating?: 'correct' | 'fuzzy' | 'wrong'; // 翻转卡模式
  selectedOption?: string; // 选择题模式
  createdAt: Date;
}

// 选择题选项
export interface QuizOption {
  legendId: string;
  nameZh: string;
  iconPath: string;
}

// 选择题问题
export interface QuizQuestion {
  targetLegend: Legend;
  options: QuizOption[];
  timeLimit: number; // 秒
}

// 翻转卡问题
export interface FlashcardQuestion {
  targetLegend: Legend;
  showAnswer: boolean;
}

// 闪卡问题
export interface SpeedQuestion {
  targetLegend: Legend;
  displayTime: number; // 毫秒
  isRevealed: boolean;
}

// 训练优先级
export interface TrainingPriority {
  legendId: string;
  priorityScore: number;
  confusionRisk: number;
  uncertainty: number;
  lowAutomaticity: number;
  timeSinceLastSeen: number;
}

// 学习路径层级
export type LearningStage = 'unmastered' | 'fuzzy' | 'proficient' | 'automated';

// 用户统计
export interface UserStats {
  totalLegends: number;
  masteredLegends: number;
  todayTrained: number;
  todayCorrect: number;
  averageConfidence: number;
  weakLegends: Legend[];
  recommendedLegends: Legend[];
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// 训练结果
export interface TrainingResult {
  sessionId: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  averageReactionTime: number;
  updatedStats: UserLegendStats[];
  confusionUpdates: ConfusionRelation[];
}

// 图例详情（包含统计）
export interface LegendDetail extends Legend {
  stats?: UserLegendStats;
  confusionPairs?: {
    legend: Legend;
    errorCount: number;
  }[];
  learningStage: LearningStage;
}

// 训练配置
export interface TrainingConfig {
  mode: TrainingMode;
  questionCount: number;
  timeLimit?: number; // 选择题限时
  displayTime?: number; // 闪卡显示时间
  includeUnmastered: boolean;
  includeFuzzy: boolean;
  includeProficient: boolean;
  includeAutomated: boolean;
}

// 混淆矩阵数据
export interface ConfusionMatrix {
  fromLegendId: string;
  toLegendId: string;
  errorCount: number;
  fromLegendName: string;
  toLegendName: string;
}

// 训练历史
export interface TrainingHistory {
  date: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  mode: TrainingMode;
}

// 弱点分析
export interface WeaknessAnalysis {
  legendId: string;
  legendName: string;
  weaknessType: 'recognition' | 'recall' | 'automaticity' | 'confusion';
  score: number;
  recommendation: string;
}