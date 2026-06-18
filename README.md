# 定向图例记忆训练系统

基于 O-legend 图例库的网页应用，用于训练用户对定向越野图例的视觉秒认能力与长期记忆稳定性。

## 核心特性

### 三种训练模式

1. **选择题模式（Recognition Test）**
   - 显示 SVG 图例 + 4 个选项
   - 1-5 秒限时
   - 选项基于混淆矩阵生成
   - 记录：正确/错误、反应时间

2. **翻转卡模式（Recall Test）**
   - 显示 SVG 图例
   - 用户心里回答
   - 点击翻转显示答案
   - 用户自评：完全正确/模糊记得/完全不会

3. **闪卡模式（Speed Recognition Test）**
   - 显示 SVG 图例
   - 0.3-1 秒后消失
   - 用户快速判断
   - 记录反应时间

### 智能调度系统

- **混淆矩阵**：自动记录图例之间的混淆关系
- **置信度系统**：多维度评估每个图例的掌握程度
- **优先级调度**：基于混淆风险、不确定性、自动化程度、时间因素

### 学习路径分层

- 🟥 未掌握（<40%）：用选择题
- 🟡 模糊（40-70%）：用翻转卡
- 🟢 熟练（70-90%）：闪卡 + 混淆测试
- 🔵 自动化（90+）：低频维持测试

## 技术栈

- **前端**: Next.js 14 + React 18 + TypeScript
- **样式**: Tailwind CSS
- **数据库**: PostgreSQL + Prisma ORM
- **状态管理**: Zustand
- **图表**: Chart.js（混淆矩阵可视化）

## 快速开始

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd oriental-training
```

### 2. 安装依赖

```bash
npm install
```

### 3. 环境配置

创建 `.env` 文件：

```env
DATABASE_URL="postgresql://user:password@localhost:5432/oriental_training"
```

### 4. 数据库设置

```bash
# 生成 Prisma 客户端
npm run db:generate

# 推送数据库 schema
npm run db:push

# 导入图例数据
npm run import:data

# 运行种子数据
npm run db:seed
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
oriental-training/
├── prisma/
│   ├── schema.prisma          # 数据库模型
│   ├── seed.ts                # 种子数据脚本
│   └── seed-data.json         # 图例种子数据
├── src/
│   ├── app/                   # Next.js App Router
│   ├── components/            # React 组件
│   ├── lib/                   # 核心算法库
│   │   ├── confusion.ts       # 混淆矩阵算法
│   │   ├── scheduler.ts       # 训练调度算法
│   │   ├── scoring.ts         # 置信度计算
│   │   └── db.ts              # 数据库连接
│   ├── stores/                # Zustand 状态管理
│   └── types/                 # TypeScript 类型定义
├── scripts/
│   └── import-data.ts         # 数据导入脚本
├── public/
│   └── legend-data/           # O-legend 图例数据
│       ├── index.html
│       └── images/
├── package.json
└── README.md
```

## 核心算法

### 置信度计算

```
Confidence = 
  RecognitionScore × 0.4
+ RecallScore × 0.3
+ AutomaticityScore × 0.2
- ConfusionRisk × 0.1
```

### 训练优先级

```
PriorityScore = 
  ConfusionRisk × 0.4
+ Uncertainty × 0.3
+ LowAutomaticity × 0.2
+ TimeSinceLastSeen × 0.1
```

### 混淆矩阵

系统自动记录用户在图例之间的混淆关系，用于：
- 生成选择题干扰项
- 决定复习优先级
- 降低混淆风险

## 数据来源

图例数据来自 [OriteerLegend](https://github.com/yourusername/O-legend)：
- ISOM 2017-2：112 条（森林）
- ISSprOM 2019-2：106 条（短距离）
- ISCD 2018：172 条（控制点描述）
- 总计：390 条

## 开发计划

### 阶段 1：基础架构 ✅
- [x] 项目初始化
- [x] 数据库设计
- [x] 图例数据导入
- [x] 核心算法实现

### 阶段 2：核心功能 🚧
- [ ] 图例索引系统
- [ ] 训练系统基础框架
- [ ] 用户界面

### 阶段 3：智能功能
- [ ] 混淆矩阵可视化
- [ ] 记忆状态系统
- [ ] 调度算法优化

### 阶段 4：优化完善
- [ ] UI/UX 优化
- [ ] 性能优化
- [ ] 测试覆盖
- [ ] 部署文档

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 致谢

- [OriteerLegend](https://github.com/yourusername/O-legend) - 图例数据来源
- [Next.js](https://nextjs.org/) - React 框架
- [Prisma](https://www.prisma.io/) - 数据库 ORM
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架