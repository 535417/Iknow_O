// 定向图例记忆训练系统 - 数据导入脚本

import fs from 'fs';
import path from 'path';

// 从 O-legend 提取数据
export function extractLegendData() {
  const indexPath = path.join(__dirname, '../O-legend/index.html');
  const htmlContent = fs.readFileSync(indexPath, 'utf-8');
  
  // 提取 ISOM_DATA
  const isomMatch = htmlContent.match(/const ISOM_DATA = (\[[\s\S]*?\]);/);
  const isomData = isomMatch ? JSON.parse(isomMatch[1]) : [];
  
  // 提取 ISSPR_DATA
  const issprMatch = htmlContent.match(/const ISSPR_DATA = (\[[\s\S]*?\]);/);
  const issprData = issprMatch ? JSON.parse(issprMatch[1]) : [];
  
  // 提取 ISC_DATA
  const iscMatch = htmlContent.match(/const ISC_DATA = (\[[\s\S]*?\]);/);
  const iscData = iscMatch ? JSON.parse(iscMatch[1]) : [];
  
  return {
    isom: isomData,
    isspr: issprData,
    isc: iscData,
    all: [...isomData, ...issprData, ...iscData],
  };
}

// 转换为数据库格式
export function transformToDatabaseFormat(rawData: any[]) {
  return rawData.map((item) => {
    // 兼容两套字段名
    const code = item.code || item.id;
    const nameZh = item.name || item.name_zh;
    const nameEn = item.name_en;
    const description = item.description;
    const iconPath = item.icon || item.image;
    const standard = item.standard;
    
    // 根据标准推断分类
    let category = '';
    if (standard === 'isom2017') {
      category = '森林';
    } else if (standard === 'issprom2019') {
      category = '短距离';
    } else if (standard === 'iscd2018') {
      category = '控制点描述';
    }
    
    // 提取标签（从编号推断）
    const tags: string[] = [];
    if (code.startsWith('1')) tags.push('地貌');
    if (code.startsWith('2')) tags.push('岩石');
    if (code.startsWith('3')) tags.push('水系');
    if (code.startsWith('4')) tags.push('植被');
    if (code.startsWith('5')) tags.push('人造地物');
    if (code.startsWith('6')) tags.push('技术符号');
    if (code.startsWith('7')) tags.push('比赛符号');
    
    return {
      code,
      nameZh,
      nameEn,
      description: description || '',
      iconPath,
      standard,
      category,
      tags,
    };
  });
}

// 生成 SQL 插入语句
export function generateInsertSQL(legends: any[]): string {
  const values = legends.map((legend) => {
    const escapedDescription = legend.description.replace(/'/g, "''");
    const tagsArray = `ARRAY[${legend.tags.map((t: string) => `'${t}'`).join(',')}]`;
    
    return `('${legend.code}', '${legend.nameZh}', '${legend.nameEn}', '${escapedDescription}', '${legend.iconPath}', '${legend.standard}', '${legend.category}', ${tagsArray})`;
  }).join(',\n');
  
  return `
INSERT INTO "Legend" (code, "nameZh", "nameEn", description, "iconPath", standard, category, tags)
VALUES
${values}
ON CONFLICT (code) DO NOTHING;
`;
}

// 生成 Prisma 种子数据
export function generateSeedData(legends: any[]) {
  return legends.map((legend) => ({
    code: legend.code,
    nameZh: legend.nameZh,
    nameEn: legend.nameEn,
    description: legend.description,
    iconPath: legend.iconPath,
    standard: legend.standard,
    category: legend.category,
    tags: legend.tags,
  }));
}

// 复制图片文件
export function copyImageFiles() {
  const sourceDir = path.join(__dirname, '../O-legend/images');
  const targetDir = path.join(__dirname, '../public/legend-data/images');
  
  // 确保目标目录存在
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  // 复制整个 images 目录
  fs.cpSync(sourceDir, targetDir, { recursive: true });
  
  console.log('图片文件复制完成');
}

// 主函数
export async function importData() {
  console.log('开始导入数据...');
  
  // 1. 提取原始数据
  const rawData = extractLegendData();
  console.log(`提取到 ${rawData.all.length} 条图例数据`);
  console.log(`  - ISOM: ${rawData.isom.length}`);
  console.log(`  - ISSprOM: ${rawData.isspr.length}`);
  console.log(`  - ISCD: ${rawData.isc.length}`);
  
  // 2. 转换为数据库格式
  const legends = transformToDatabaseFormat(rawData.all);
  console.log('数据格式转换完成');
  
  // 3. 生成种子数据
  const seedData = generateSeedData(legends);
  
  // 4. 保存种子数据到文件
  const seedPath = path.join(__dirname, '../prisma/seed-data.json');
  fs.writeFileSync(seedPath, JSON.stringify(seedData, null, 2));
  console.log(`种子数据已保存到: ${seedPath}`);
  
  // 5. 复制图片文件
  copyImageFiles();
  
  console.log('数据导入完成！');
  
  return {
    total: legends.length,
    seedPath,
    legends: seedData,
  };
}

// 如果直接运行此脚本
if (require.main === module) {
  importData()
    .then((result) => {
      console.log(`成功导入 ${result.total} 条图例`);
      console.log(`种子文件: ${result.seedPath}`);
    })
    .catch((error) => {
      console.error('导入失败:', error);
      process.exit(1);
    });
}