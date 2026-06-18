import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* 头部 */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">定向图例训练</h1>
                <p className="text-sm text-gray-500">视觉自动化认知训练系统</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-4">
              <Link href="/legend" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                图例库
              </Link>
              <Link href="/training" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                训练
              </Link>
              <Link href="/stats" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                统计
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* 欢迎区域 */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            定向越野图例记忆训练
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            通过选择题、翻转卡、闪卡三种模式，将图例从"需要思考识别"训练为"看到即理解的自动化认知"
          </p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="card p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-2">390</div>
            <div className="text-gray-600">图例总数</div>
          </div>
          <div className="card p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">112</div>
            <div className="text-gray-600">ISOM 2017-2</div>
          </div>
          <div className="card p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">106</div>
            <div className="text-gray-600">ISSprOM 2019-2</div>
          </div>
          <div className="card p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">172</div>
            <div className="text-gray-600">ISCD 2018</div>
          </div>
        </div>

        {/* 训练模式 */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">三种训练模式</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 选择题模式 */}
            <div className="card p-8 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">选择题模式</h4>
              <p className="text-gray-600 mb-4">
                显示 SVG 图例，从 4 个选项中选择正确答案。选项基于混淆矩阵生成，1-5 秒限时。
              </p>
              <div className="text-sm text-gray-500">
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  训练识别能力
                </div>
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  记录反应时间
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  更新混淆矩阵
                </div>
              </div>
            </div>

            {/* 翻转卡模式 */}
            <div className="card p-8 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">翻转卡模式</h4>
              <p className="text-gray-600 mb-4">
                显示 SVG 图例，用户心里回答后点击翻转查看答案，自评掌握程度。
              </p>
              <div className="text-sm text-gray-500">
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  训练回忆能力
                </div>
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  主动回忆强化
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  自我评估反馈
                </div>
              </div>
            </div>

            {/* 闪卡模式 */}
            <div className="card p-8 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-3">闪卡模式</h4>
              <p className="text-gray-600 mb-4">
                显示 SVG 图例 0.3-1 秒后消失，用户快速判断是否认识，训练秒认能力。
              </p>
              <div className="text-sm text-gray-500">
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  训练自动化认知
                </div>
                <div className="flex items-center mb-1">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  限时快速识别
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  秒认能力评估
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 核心理念 */}
        <div className="card p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">核心设计理念</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">置信度系统</h4>
              <p className="text-gray-600 mb-4">
                每个图例不是简单"会/不会"，而是有 0-100 的置信度分数，由三类证据构成：
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span><strong>识别证据</strong>：选择题正确率与反应时间</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span><strong>回忆证据</strong>：翻转卡主动回忆能力</span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span><strong>自动化证据</strong>：闪卡秒认反应时间</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">智能调度系统</h4>
              <p className="text-gray-600 mb-4">
                系统每次推荐训练时根据优先级计算公式：
              </p>
              <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm">
                <div>Priority = </div>
                <div className="ml-4">ConfusionRisk × 0.4</div>
                <div className="ml-4">+ Uncertainty × 0.3</div>
                <div className="ml-4">+ LowAutomaticity × 0.2</div>
                <div className="ml-4">+ TimeSinceLastSeen × 0.1</div>
              </div>
              <p className="text-gray-500 text-sm mt-3">
                不使用纯时间衰减模型，而是基于证据缺失与不确定性上升
              </p>
            </div>
          </div>
        </div>

        {/* 快速开始 */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">开始训练</h3>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/training" className="btn-primary btn-lg">
              开始今日训练
            </Link>
            <Link href="/legend" className="btn-outline btn-lg">
              浏览图例库
            </Link>
          </div>
        </div>
      </main>

      {/* 底部 */}
      <footer className="bg-white border-t mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>定向图例记忆训练系统 - 基于 O-legend 图例库</p>
            <p className="mt-2">ISOM 2017-2 / ISSprOM 2019-2 / ISCD 2018</p>
          </div>
        </div>
      </footer>
    </div>
  );
}