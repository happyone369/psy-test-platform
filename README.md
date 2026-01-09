# 心理测验平台

专业的心理健康评估平台，提供多种心理量表测评服务，采用极简治愈风格设计，支持登入码验证和完整测评报告生成。

## 技术栈

### 核心框架
- **Next.js 16.0.7** - React 全栈框架，使用 App Router
- **React 19.2.0** - UI 组件库
- **TypeScript 5.x** - 类型安全开发

### UI 组件与样式
- **Tailwind CSS 4.1.9** - 原子化 CSS 框架
- **shadcn/ui** - 基于 Radix UI 的高质量组件库
- **Radix UI** - 无障碍访问的底层 UI 原语组件
- **Lucide React** - 图标库
- **next-themes** - 明暗主题切换

### 数据可视化
- **Recharts 2.15.4** - 图表库（柱状图、雷达图）
- **html2canvas 1.4.1** - 将 HTML 转换为 Canvas 实现报告导出

### 表单与验证
- **React Hook Form 7.60.0** - 表单管理
- **Zod 3.25.76** - 数据验证
- **@hookform/resolvers 3.10.0** - 表单验证解析器

### 辅助工具库
- **clsx & tailwind-merge** - 类名合并工具
- **class-variance-authority** - 组件变体管理
- **date-fns 4.1.0** - 日期处理
- **embla-carousel-react** - 轮播组件
- **sonner** - Toast 通知

## 环境要求

- **Node.js**: >= 18.x
- **包管理器**: npm / yarn / pnpm（推荐 pnpm）

## 安装依赖

```bash
# 使用 npm
npm install

# 使用 yarn
yarn install

# 使用 pnpm（推荐）
pnpm install
```

## 本地开发运行

```bash
# 启动开发服务器
npm run dev
# 或
yarn dev
# 或
pnpm dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

开发服务器支持热重载，修改文件后会自动刷新页面。

## 构建生产版本

```bash
# 构建生产版本
npm run build
# 或
yarn build
# 或
pnpm build
```

构建完成后会在 `.next` 目录生成优化的生产文件。

## 预览构建结果

```bash
# 启动生产服务器
npm run start
# 或
yarn start
# 或
pnpm start
```

访问 [http://localhost:3000](http://localhost:3000) 查看生产版本。

## 项目结构

```
├── app/                          # Next.js App Router 页面
│   ├── scale-list.tsx            # 量表列表（含筛选）
│   ├── scale-info.tsx            # 量表详情信息
│   ├── scale-dimensions.tsx      # 量表维度手风琴
│   ├── test-page.tsx             # 答题页面主组件
│   ├── test-result.tsx           # 测评结果报告组件
│   ├── report-example.tsx        # 报告示例（图表）
│   ├── report-renderer.tsx       # 动态报告渲染器
│   └── ui/                       # shadcn/ui 组件库
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── accordion.tsx
│       ├── tabs.tsx
│       ├── progress.tsx
│       ├── chart.tsx
│       └── ...                   # 其他 UI 组件
│
├── data/                         # 静态数据文件
│   ├── subjects-data.json        # 量表基础信息（8个量表）
│   ├── questions-data.json       # 题目数据
│   └── use-toast.ts              # Toast 通知
│
├── public/                       # 静态资源
│   ├── wechat-qr-code.png        # 微信二维码（FYW3986）
│   └── ...                       # 其他图标、图片
│
├── next.config.mjs               # Next.js 配置
├── tailwind.config.js            # Tailwind CSS 配置
├── tsconfig.json                 # TypeScript 配置
└── package.json                  # 项目依赖
```

## 核心功能

### 1. 量表管理系统
- 8 种心理量表：SCL-90、SDS、SAS、EPQ、MBTI、PHQ-9、GAD-7、PSQI
- 按分类筛选（全部/心理健康/抑郁焦虑/性格测试/睡眠质量）
- 显示题目数、预计时间、完成人数（虚拟数据 9998 人）
- 桌面端表格视图 + 移动端卡片视图

### 2. 测评结果报告系统
- **报告摘要**：
  - 平均分（总体评估分数）
  - 阳性因子数（需关注的维度数量）
  - 需关注项（超过阈值的项目数）

- **维度评估结果**：
  - 各维度名称、分数、进度条
  - 彩色进度条（绿色=正常，黄色=轻度，橙色=中度，红色=重度）
  
- **数据可视化**：
  - 柱状图/雷达图切换展示
  - 各维度得分对比分析
  
- **专业分析**：
  - 结果分析 Tab（症状解读）
  - 调适建议 Tab（改善措施）
  - 注意事项 Tab（就医提醒）
  
- **微信引导区域**：
  - 微信号：FYW3986
  - 备注提示：「测验报告」
  - 服务介绍：AI 深度解读、专属成长计划、1v1 私人咨询、心理知识库、社群福利
  - 微信二维码展示（可扫码添加）
  
- **报告导出功能**：
  - 下载报告 JPG（完整报告含二维码）
  - 自动转换现代 CSS 颜色（oklch/oklab → HEX）
  - 高清图片导出（2倍分辨率）

### 3. 主题系统
- 明暗主题切换（Light/Dark Mode）

### 修改量表数据
编辑 `data/subjects-data.json` 添加/修改量表信息：
```json
{
  "id": "scl-90",
  "name": "症状自评量表",
  "nameEn": "SCL-90",
  "category": "心理健康",
  "questions": 90,
  "time": 15,
  "description": "量表描述...",
  "dimensions": [...]
}
```

### 修改题目数据
编辑 `data/questions-data.json` 添加/修改题目：
```json
{
  "scl-90": [
    {
      "id": 1,
      "text": "题目内容",
      "dimension": "维度名称",
      "options": [...]
    }
  ]
}
```

### 修改报告模板
编辑 `data/reports.json` 自定义报告内容和样式。

## 部署

### Vercel 部署（推荐）
1. 将项目推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 自动检测 Next.js 配置并部署
4. 每次推送代码自动重新部署

### 其他平台
- **Netlify**: 支持 Next.js 部署
- **Cloudflare Pages**: 支持 Next.js 部署
- **自建服务器**: `npm run build && npm run start`

## 开发说明

### 添加新量表流程
1. 在 `data/subjects-data.json` 添加量表信息
2. 添加组件（如需）
```bash
npx shadcn@latest add [component-name]
```

## 许可证

© 2025 心理测验平台. All rights reserved.

## 技术支持

如有问题，请联系：
- 微信：FYW3986
- 备注：「测验报告」
