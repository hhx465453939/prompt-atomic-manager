# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 **Atomic Design（原子化设计）** 理念的提示词管理系统，用于将复杂的单体提示词分解为可复用的功能模块（Modules），然后根据标签和动态参数重新组装和优化。

**核心理念：** 将提示词视为"乐高积木"，可以混合、匹配和针对不同场景（指令 vs 角色扮演）进行优化。

## 常用命令

### 开发命令

```bash
# 启动开发服务器（默认端口 5173）
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 运行 ESLint 代码检查
npm run lint
```

### 添加新的提示词文件

1. 将 Markdown 文件（`.md`）放置在 `src/prompts/` 目录下
2. 推荐使用文件夹分类，例如：
   - `src/prompts/Crypto/` - 加密货币相关
   - `src/prompts/Writing/` - 写作相关
   - `src/prompts/Commands/` - 指令类
   - `src/prompts/Role/` - 角色扮演类

应用会使用 `import.meta.glob` 自动加载这些文件作为模块。

## 代码架构

### 技术栈

- **框架：** React 19 + TypeScript
- **构建工具：** Vite
- **状态管理：** Zustand（持久化到 localStorage）
- **样式：** Tailwind CSS 4.x
- **动画：** Framer Motion
- **图标：** Lucide React
- **Markdown 渲染：** react-markdown

### 核心数据结构

#### PromptModule（提示词模块）
```typescript
interface PromptModule {
  id: string;
  name: string;
  content: string;          // 包含 {{key}} 占位符的模板字符串
  tags: Tag[];
  parameters: Parameter[];  // 模块中的可变参数
  description?: string;
  author?: string;          // "System" 或 "User"
  version: number;
}
```

#### PromptVersion（提示词版本）
```typescript
interface PromptVersion {
  id: string;
  versionNumber: number;
  createdAt: number;
  modules: PromptModule[];  // 该版本的模块组合
  originalPrompt?: string;
  name: string;
}
```

#### Parameter（参数）
```typescript
interface Parameter {
  key: string;
  label: string;            // 显示标签，如 "Market", "Time"
  defaultValue: string;
  currentValue?: string;
  type?: 'text' | 'select' | 'number';
  options?: string[];       // select 类型的选项
}
```

### 目录结构

```
src/
├── components/
│   ├── Analysis/
│   │   └── AnalysisWorkbench.tsx    # AI 分析工作台：将复杂提示词分解为模块
│   ├── Builder/
│   │   └── PromptBuilder.tsx        # 核心构建器：模块组装和预览
│   ├── Layout.tsx                    # 主布局和导航
│   └── Settings.tsx                  # LLM API 配置页面
├── hooks/
│   └── useFileLoader.ts              # 自动加载本地 .md 文件
├── prompts/                          # 提示词源文件目录
│   ├── Commands/                     # 指令类提示词
│   └── Role/                         # 角色扮演类提示词
├── services/
│   └── llm.ts                        # LLM API 服务（分析和优化）
├── store/
│   ├── usePromptStore.ts             # 提示词和模块状态管理
│   └── useSettingsStore.ts           # 应用设置状态管理
├── types/
│   └── index.ts                      # TypeScript 类型定义
├── App.tsx                           # 应用根组件
└── main.tsx                          # 应用入口
```

### 核心架构模式

#### 1. 状态管理（Zustand）

**usePromptStore：** 管理模块库、版本和当前活动版本
- `modules` - 所有可用的提示词模块库
- `versions` - 保存的提示词版本
- `activeVersionId` - 当前活动的版本 ID
- `addModule()` - 添加新模块
- `updateModule()` - 更新现有模块
- `createVersion()` - 从模块组合创建新版本
- `deleteVersion()` - 删除版本
- `importLocalFiles()` - 从本地文件系统导入提示词

**useSettingsStore：** 管理 LLM API 配置
- `llmProvider` - LLM 提供商（'openai' | 'custom'）
- `baseUrl` - API 基础 URL
- `apiKey` - API 密钥
- `model` - 模型名称
- `theme` - 主题设置

#### 2. 三大核心功能区

**Analysis Workbench（分析工作台）：**
- 输入复杂提示词文本
- 调用 LLM 将其分解为功能模块
- 自动提取：
  - 模块名称和描述
  - 标签（Role、Instruction、Constraint、Example 等）
  - 参数（变量部分，使用 `{{key}}` 占位符）
- 保存分解后的模块到库中

**Prompt Builder（构建器）：**
- 左侧：模块库（带标签过滤和搜索）
- 中间：组装画布（可排序、配置参数）
- 右侧：实时预览和 AI 优化
- 支持两种优化模式：
  - **Instruction（指令优化）：** 让提示词更精确、简洁、有效
  - **Role/Persona（角色优化）：** 将提示词改写为专家角色扮演形式

**Settings（设置）：**
- 配置 LLM API（支持 OpenAI 兼容接口）
- 设置 Base URL、API Key、模型名称

#### 3. 自动文件加载

`useFileLoader` Hook 使用 Vite 的 `import.meta.glob` 自动加载 `src/prompts/**/*.md`：
- 每个文件被转换为一个"原始"模块
- 使用文件路径作为稳定 ID
- 标记为 `'imported'` 和 `'LocalFile'` 作者
- 避免重复导入

#### 4. 模板系统

模块内容使用 `{{key}}` 占位符语法：
```markdown
你是一位专业的金融分析师，专注于 {{market}} 市场。
请分析 {{timeFrame}} 内的市场趋势，重点关注 {{focus}}。
```

参数配置：
```typescript
{
  key: 'market',
  label: 'Market',
  defaultValue: 'A股'
}
```

生成时自动替换占位符。

### ESLint 配置

项目使用 TypeScript ESLint 和 React 相关插件：
- `@eslint/js` - 基础 JS 规则
- `typescript-eslint` - TypeScript 规则
- `eslint-plugin-react-hooks` - React Hooks 规则
- `eslint-plugin-react-refresh` - Vite React Refresh 规则

配置文件：`eslint.config.js`

### TypeScript 配置

- 使用项目引用（Project References）
- `tsconfig.app.json` - 应用代码配置
- `tsconfig.node.json` - 构建脚本配置

## 开发注意事项

### 代码风格

- 使用 TypeScript 严格模式
- 组件使用函数式组件和 Hooks
- 状态管理优先使用 Zustand store
- 样式使用 Tailwind CSS 工具类
- 使用 `clsx` 进行条件类名合并

### 添加新功能时的考虑

1. **新模块类型：** 更新 `src/types/index.ts`
2. **状态变更：** 修改相应的 Zustand store
3. **LLM 功能：** 在 `src/services/llm.ts` 中添加新函数
4. **新视图：** 在 `src/components/Layout.tsx` 中注册导航项

### 关键设计原则

1. **模块化：** 一切都是可复用的模块原子
2. **可组合性：** 模块可以自由组合和排序
3. **参数化：** 支持动态参数替换
4. **版本控制：** 保存和管理提示词的不同版本
5. **AI 增强：** 集成 LLM 进行智能分析和优化

## 扩展方向

- 添加更多 LLM 提供商支持
- 实现模块导入/导出功能
- 添加模块分享和协作功能
- 支持更多参数类型（多选、日期等）
- 实现模块依赖关系和冲突检测
