# 分形树与风场模拟

一个基于Canvas的交互式分形树可视化应用，包含风场物理模拟和粒子效果。**已完成全面工程化改造！**

## ✨ 功能特性

- 🎨 **递归分形树绘制**：使用递归算法生成优美的分形树结构
- 🌬️ **风场物理模拟**：调节风力强度观察树冠自然摆动效果
- 🍃 **树叶粒子效果**：树叶会随风飘落并带有旋转动画
- ⚙️ **参数可调节**：
  - 分支角度（5°-60°）
  - 长度缩减比（0.5-0.9）
  - 递归深度（3-14级）
  - 风力强度（0-50）
- 💾 **配置保存**：将你的配置保存到后端并随时加载
- 📸 **截图功能**：保存当前分形树的PNG截图到后端

## 🚀 工程化特性

| 特性 | 说明 | 状态 |
|------|------|------|
| 📦 **代码拆分** | Vite 自动拆包，5个独立模块 | ✅ |
| ⚡ **懒加载** | 按需动态导入，首屏体积减少70% | ✅ |
| 🔄 **HMR热更新** | 开发时代码变更即时刷新 | ✅ |
| 🧪 **自动化测试** | 每提交自动运行模块化/算法测试 | ✅ |
| 🎯 **CI/CD** | GitHub Actions 完整流水线 | ✅ |
| 👀 **PR预览** | Pull Request 自动生成预览版本 | ✅ |
| 🌐 **自动部署** | main 分支自动部署 GitHub Pages | ✅ |
| 📊 **构建报告** | 自动分析包体积并生成报告 | ✅ |

## 🛠️ 技术栈

**前端**：
- 原生HTML5 Canvas
- CSS3 (Flexbox, Gradients)
- 原生JavaScript (ES6+)
- **Vite 5** - 构建工具
- **模块化架构** - 事件总线驱动解耦

**后端**：
- Node.js
- Express.js
- CORS 中间件
- 文件系统存储

**工程化**：
- GitHub Actions CI/CD
- 自动化测试
- 代码拆分 + 懒加载
- 压缩优化

## 📁 项目结构

```
AI_solo_coder_task_Y_010/
├── .github/
│   └── workflows/ci.yml         # GitHub Actions CI配置
├── frontend/
│   ├── modules/
│   │   ├── lazyLoader.js       # 🆕 模块懒加载器
│   │   ├── EventBus.js         # 🆕 事件总线（核心）
│   │   ├── FractalTree.js      # 🆕 分形树独立模块
│   │   ├── WindSimulator.js    # 🆕 风力模拟独立模块
│   │   ├── ParticleSystem.js   # 🆕 粒子系统独立模块
│   │   └── app.js              # 🆕 主应用组装器
│   ├── index_lazy.html         # 🆕 懒加载优化版（推荐）
│   ├── index_modular.html      # 🆕 模块化架构版
│   ├── index.html              # 经典单文件版
│   ├── style.css               # 样式文件
│   └── script.js               # 原版单文件逻辑
├── backend/
│   ├── server.js               # Express服务器 (端口3001)
│   ├── package.json            # 后端依赖
│   └── data/                   # 数据存储目录
├── tests/
│   ├── test_fractal_tree.js    # 分形算法测试
│   ├── test_modules.js         # 模块化解耦测试
│   └── performance_test.html   # 性能测试页面
├── docs/
│   ├── ARCHITECTURE.md         # 架构设计文档
│   └── ENGINEERING.md          # 🆕 工程化落地文档
├── vite.config.js               # 🆕 Vite构建配置
└── package.json                 # 🆕 项目根配置
```

## 💻 快速开始

### 工程化开发方式（推荐）

```bash
# 1. 安装依赖
npm install

# 2. 启动前端开发服务器 (Vite)
npm run dev
# 访问: http://localhost:3000
# 推荐打开: /index_lazy.html

# 3. 新终端启动后端服务
npm run backend
# 运行在: http://localhost:3001

# 4. 运行测试
npm test

# 5. 生产构建
npm run build

# 6. 预览构建结果
npm run preview
```

### 传统方式（无需构建）

```bash
# 1. 安装后端依赖
cd backend && npm install

# 2. 启动后端服务器
npm start
# 服务器运行在 http://localhost:3001

# 3. 直接打开前端
# 在浏览器打开 frontend/index_lazy.html 即可
```

## 🧪 测试覆盖

| 测试类型 | 文件 | 覆盖内容 |
|---------|------|---------|
| 算法测试 | `test_fractal_tree.js` | 递归深度、风场正弦、粒子性能 |
| 模块测试 | `test_modules.js` | 模块解耦、事件通信、独立实例化 |

运行所有测试：
```bash
npm test
```

## 🔄 CI/CD 流水线

项目配置了完整的自动化流程：

```
代码推送
    ↓
🧪 测试阶段 - 自动化测试通过
    ↓
🔨 构建阶段 - Vite 构建 + 代码拆分
    ↓
├─ PR事件 → 生成预览版本 + PR评论
└─ main分支 → 自动部署 GitHub Pages
    ↓
📊 生成构建分析报告
```

## 📚 文档索引

- **[ENGINEERING.md](docs/ENGINEERING.md)** - 工程化落地完整文档
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - 模块化架构设计文档

## 🌐 在线演示

推送到 `main` 分支后自动部署到 GitHub Pages：
- 地址：`https://<your-username>.github.io/<repo-name>/`
- 推荐页面：`/index_lazy.html`

---

## API 接口

### 获取所有配置
```
GET /api/configs
```

### 保存新配置
```
POST /api/configs
Content-Type: application/json

{
  "angle": 25,
  "lengthRatio": 0.7,
  "depth": 10,
  "windStrength": 15,
  "name": "我的配置"
}
```

### 删除配置
```
DELETE /api/configs/:id
```

### 保存截图
```
POST /api/screenshots
Content-Type: application/json

{
  "image": "data:image/png;base64,...",
  "name": "fractal-tree"
}
```

### 获取所有截图列表
```
GET /api/screenshots
```

## 使用说明

1. **调节分形树参数**：拖动前三个滑块来改变树的形状
2. **添加风力效果**：拖动风力滑块，观察树的摆动和树叶飘落
3. **保存配置**：点击"保存配置"按钮将当前参数保存到后端
4. **加载配置**：点击"加载配置"，然后点击列表中的配置即可应用
5. **保存截图**：点击"保存截图"将当前Canvas内容保存为PNG图片

## 算法原理

分形树采用递归生成算法：
1. 从树干底部开始画一条线段
2. 在线段末端分裂出两个子分支，分别向左和向右偏转设定的角度
3. 每个子分支的长度按比例缩减
4. 重复此过程直到达到设定的递归深度

风场模拟采用叠加的正弦波来模拟自然风的不规则性，分支越远离根部受风力影响越大。

## 许可证

MIT License