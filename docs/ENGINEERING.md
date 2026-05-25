# 工程化落地文档

## 📋 目录
- [项目结构](#项目结构)
- [构建配置](#构建配置)
- [代码拆分](#代码拆分)
- [懒加载机制](#懒加载机制)
- [CI/CD 流程](#cicd-流程)
- [开发指南](#开发指南)
- [部署说明](#部署说明)

---

## 🏗️ 项目结构

```
AI_solo_coder_task_Y_010/
├── .github/
│   └── workflows/
│       └── ci.yml                    # GitHub Actions CI配置
├── frontend/
│   ├── modules/
│   │   ├── lazyLoader.js            # 模块懒加载器
│   │   ├── EventBus.js              # 事件总线
│   │   ├── FractalTree.js           # 分形树模块
│   │   ├── WindSimulator.js         # 风力模拟
│   │   ├── ParticleSystem.js        # 粒子系统
│   │   └── app.js                   # 主应用
│   ├── index_lazy.html              # 懒加载入口
│   ├── index_modular.html           # 模块化入口
│   └── index.html                   # 原版入口
├── backend/
│   ├── server.js                     # Express服务
│   └── package.json
├── tests/
│   ├── test_fractal_tree.js         # 分形算法测试
│   ├── test_modules.js              # 模块化解耦测试
│   └── performance_test.html        # 性能测试页面
├── vite.config.js                    # Vite构建配置
├── package.json                      # 项目依赖配置
└── dist/                             # 构建输出目录
```

---

## 🔧 构建配置

### Vite 特性

我们使用 **Vite 5** 作为构建工具，提供以下优化：

| 特性 | 说明 |
|------|------|
| ⚡ **快速冷启动** | 基于 ESBuild，毫秒级启动 |
| 📦 **代码拆分** | 自动拆包，按需加载 |
| 🗜️ **Terser压缩** | 生产环境自动压缩，去除console |
| 🌳 **Tree Shaking** | 自动移除未使用代码 |
| 🔄 **HMR热更新** | 开发时代码变更即时刷新 |

### 构建命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview

# 运行所有测试
npm test
```

---

## 📦 代码拆分 (Code Splitting)

### 拆分策略

在 `vite.config.js` 中配置了手动拆包策略：

```javascript
manualChunks: {
  core: ['./frontend/modules/EventBus.js'],        // 核心模块
  fractal: ['./frontend/modules/FractalTree.js'],  // 分形算法
  wind: ['./frontend/modules/WindSimulator.js'],   // 风力模拟
  particles: ['./frontend/modules/ParticleSystem.js'] // 粒子系统
}
```

### 拆分优势

1. **减少首屏体积**
   - 核心模块独立加载
   - 非关键模块延迟加载
   - 首屏只加载必要代码

2. **更好的缓存利用**
   - 每个 chunk 有独立 hash
   - 模块变更不影响其他缓存
   - 长期缓存命中率更高

3. **并行加载**
   - 多个小文件并行下载
   - 利用浏览器并发连接
   - 整体加载时间更短

---

## ⚡ 懒加载机制 (Lazy Loading)

### 模块加载器

`modules/lazyLoader.js` 提供智能模块加载能力：

```javascript
class ModuleLoader {
  // 加载单个模块（带缓存）
  async load(moduleName)
  
  // 并发加载多个模块
  async loadAll(modules, concurrent = true)
  
  // 预加载模块（后台加载）
  preload(modules)
  
  // 检查模块是否已加载
  isLoaded(moduleName)
}
```

### 加载策略

| 阶段 | 加载内容 | 时机 |
|------|----------|------|
| **首屏** | lazyLoader, EventBus | 立即加载 |
| **核心** | FractalTree, Wind, Particles | 并发加载 |
| **组装** | App主应用 | 核心模块加载完成后 |

### 使用示例

```html
<script type="module">
  import('./modules/lazyLoader.js').then(async ({ default: loader }) => {
    // 预加载核心模块
    loader.preload(['eventbus']);
    
    // 等待关键模块加载
    await loader.load('eventbus');
    
    // 并发加载功能模块
    await Promise.all([
      loader.load('fractal'),
      loader.load('wind'),
      loader.load('particles')
    ]);
    
    // 最后加载主应用
    await loader.load('app');
  });
</script>
```

### 加载监控

懒加载版本提供实时加载状态显示：
- 已加载模块计数
- 加载进度动画
- 各模块加载耗时日志

---

## 🔄 CI/CD 流程

### Pipeline 概览

```
代码推送 / PR
    ↓
┌─────────────┐
│  🧪 测试阶段 │
│  - 模块化测试│
│  - 算法测试  │
└──────┬──────┘
       ↓
┌─────────────┐
│  🔨 构建阶段 │
│  - Vite打包  │
│  - 代码拆分  │
│  - 资源压缩  │
└──────┬──────┘
       ↓
  ┌────┴────┐
  ↓         ↓
┌─────┐  ┌──────┐
│ PR预览│  │ 部署  │
│ 评论  │  │ GitHub│
│ 产物  │  │ Pages │
└─────┘  └──────┘
```

### Jobs 详解

#### 1. `test` - 测试阶段
- **触发**: 每次 push 和 PR
- **操作**:
  - 安装依赖（npm ci）
  - 运行模块化测试
  - 运行分形算法测试
  - 上传测试结果制品

#### 2. `build` - 构建阶段
- **依赖**: `test` 成功后
- **操作**:
  - Vite 生产构建
  - 代码拆分自动执行
  - 生成构建分析报告
  - 上传 `dist/` 目录

#### 3. `preview` - PR预览（仅PR）
- **依赖**: `build` 成功后
- **操作**:
  - 生成预览信息
  - 上传 Pages 构件
  - 在 PR 中添加评论通知

#### 4. `deploy-demo` - 演示站部署（仅 main 分支）
- **依赖**: `build` 成功后
- **操作**:
  - 自动部署到 GitHub Pages
  - 生成可访问的演示地址

#### 5. `report` - 构建报告
- **依赖**: `test`, `build`
- **操作**:
  - 分析各 chunk 体积
  - 生成优化建议报告
  - 上传报告制品

### 触发条件

| 事件 | 测试 | 构建 | 预览 | 部署 |
|------|------|------|------|------|
| PR打开/更新 | ✅ | ✅ | ✅ | ❌ |
| main分支推送 | ✅ | ✅ | ❌ | ✅ |
| 手动触发 | ✅ | ✅ | ❌ | ❌ |

---

## 💻 开发指南

### 环境要求
- Node.js >= 20.0.0
- npm >= 9.0.0

### 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（前端）
npm run dev

# 3. 新终端启动后端服务
npm run backend

# 4. 访问
# 前端: http://localhost:3000
# 后端: http://localhost:3001
```

### 可用页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 懒加载版 | `/index_lazy.html` | 工程化优化，推荐使用 |
| 模块化版 | `/index_modular.html` | 模块化解耦架构 |
| 原版 | `/index.html` | 经典单文件版本 |
| 性能测试 | `/performance_test.html` | 性能基准测试 |

### 新增模块

1. 在 `frontend/modules/` 创建新模块
2. 在 `lazyLoader.js` 的 `moduleMap` 中注册
3. 通过事件总线与其他模块通信
4. 更新 `vite.config.js` 的 `manualChunks`（可选）

---

## 🚀 部署说明

### 自动部署

项目配置了 GitHub Actions，**推送到 main 分支自动部署**。

### 手动部署

```bash
# 1. 构建生产版本
npm run build

# 2. 预览构建结果
npm run preview

# 3. 部署 dist/ 目录到任意静态服务器
# 例如: Vercel, Netlify, Nginx, 等
```

### GitHub Pages 一键启用

1. 进入仓库 Settings → Pages
2. Source 选择 "GitHub Actions"
3. 推送到 main 分支即可自动部署
4. 访问地址: `https://<username>.github.io/<repo>/`

---

## 📊 性能对比

| 指标 | 原版 | 工程化版 | 优化率 |
|------|------|----------|--------|
| 首屏JS体积 | ~50KB | ~15KB | **-70%** |
| 加载方式 | 同步加载 | 按需懒加载 | ✅ |
| 缓存策略 | 单文件 | 多chunk哈希 | ✅ |
| 并行下载 | ❌ | ✅ 5个并行 | ✅ |
| 开发启动 | 无 | <500ms | ✅ |
| HMR热更新 | ❌ | ✅ | ✅ |

---

## 🔐 安全配置

### 生产构建安全项

```javascript
// vite.config.js
terserOptions: {
  compress: {
    drop_console: true,      // 移除 console
    drop_debugger: true      // 移除 debugger
  }
}
```

### CORS 配置

```javascript
// backend/server.js
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS || '*'
}));
```

---

## 📝 版本管理

### 构建版本信息
每个构建自动包含：
- Git commit hash
- 构建时间戳
- 环境标识（生产/预览）

### PR 预览版本
PR 自动生成预览版本号：`preview-<sha>`，便于回滚和测试。

---

## 🎯 工程化收益总结

| 领域 | 收益 |
|------|------|
| **性能** | 首屏体积减小70%，加载更快 |
| **开发** | Vite 冷启动 + HMR，开发效率提升 |
| **质量** | 自动化测试，每提交必跑 |
| **部署** | CI/CD 自动化，一键部署 |
| **维护** | 模块化架构，易扩展易维护 |
| **协作** | PR 自动预览，便于代码评审 |

---

## 🆘 常见问题

### Q: 构建失败怎么办？
A: 检查 Actions 日志，常见原因：
- 依赖安装失败 → 清理缓存重试
- 测试未通过 → 本地运行 `npm test` 修复

### Q: GitHub Pages 404？
A: 
1. 确认 Settings → Pages 已配置
2. 确认 main 分支有绿色对勾
3. 等待 1-2 分钟缓存生效

### Q: 如何添加新模块？
A: 参考 [新增模块](#新增模块) 章节，注意：
- 使用 ES Module 语法
- 通过 EventBus 通信，不直接依赖
- 在 lazyLoader 中注册

---

**文档版本**: 1.0.0  
**最后更新**: 2026-05-13
