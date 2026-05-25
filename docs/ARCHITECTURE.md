# 分形树应用 - 模块化架构文档

## 🏗️ 架构概述

本应用采用**发布-订阅模式**，通过 `EventBus` 事件总线实现各模块间的解耦通信。

```
┌─────────────────────────────────────────────────────────┐
│                     主应用 (app.js)                       │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                    EventBus 事件总线                      │
│  - publish(event, data)                                   │
│  - subscribe(event, callback)                             │
│  - unsubscribe(event, callback)                           │
└─────────────────────────────────────────────────────────┘
       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
       │              │       │              │       │              │
       ▼              ▼       ▼              ▼       ▼              ▼
┌────────────┐  ┌────────────┐  ┌────────────────┐
│ FractalTree│  │WindSimulato│  │ParticleSystem  │
│  分形树    │  │ 风力模拟器  │  │  粒子系统      │
└────────────┘  └────────────┘  └────────────────┘
```

## 📦 模块说明

### 1. EventBus - 事件总线

**文件**: `frontend/modules/EventBus.js`

核心通信层，实现发布-订阅模式，所有模块通过此总线进行通信。

**API**:
- `publish(eventName, data)` - 发布事件
- `subscribe(eventName, callback)` - 订阅事件
- `unsubscribe(eventName, callback)` - 取消订阅
- `once(eventName, callback)` - 一次性订阅

---

### 2. FractalTree - 分形树模块

**文件**: `frontend/modules/FractalTree.js`

负责分形树的生成与绘制，独立于风力计算和粒子系统。

**订阅事件**:
- `wind:updated` - 接收风力偏移
- `params:updated` - 接收参数更新
- `tree:regenerate` - 触发生成

**发布事件**:
- `tree:paramsUpdated` - 参数已更新
- `tree:regenerated` - 树已重新生成
- `tree:leavesReady` - 叶子点位准备完成

---

### 3. WindSimulator - 风力模拟器

**文件**: `frontend/modules/WindSimulator.js`

独立的风力物理计算模块，模拟自然风的波动。

**订阅事件**:
- `wind:strength` - 设置风力强度
- `wind:frequency` - 设置波动频率
- `wind:pause/resume` - 暂停/恢复
- `simulation:tick` - 帧更新

**发布事件**:
- `wind:strengthUpdated` - 风力已更新
- `wind:paused/resumed` - 状态变更
- `wind:updated` - 每一帧的风力数据

---

### 4. ParticleSystem - 粒子系统

**文件**: `frontend/modules/ParticleSystem.js`

独立的树叶粒子管理系统，负责粒子的生成、更新和渲染。

**订阅事件**:
- `wind:updated` - 接收风力影响
- `tree:leavesReady` - 接收生成点位
- `particles:setMax` - 设置最大粒子数
- `simulation:tick` - 帧更新

**发布事件**:
- `particles:updated` - 粒子已更新
- `particles:cleared` - 粒子已清空

---

## 🔄 事件流图

### 单次帧更新流程

```
主应用 animate()
    ↓
eventBus.publish('simulation:tick', deltaTime)
    │
    ├─→ WindSimulator.update()  计算风力
    │      ↓
    │      eventBus.publish('wind:updated', {...})
    │
    ├─→ FractalTree.draw()      绘制分形树
    │      ↓
    │      eventBus.publish('tree:leavesReady', leafPoints)
    │
    └─→ ParticleSystem.update()  更新粒子
           ↓
           eventBus.publish('particles:updated', {...})
```

### 参数更新流程

```
用户拖动滑块
    ↓
eventBus.publish('params:updated', {...})
    ↓
FractalTree.updateParams()
    ↓
eventBus.publish('tree:paramsUpdated', {...})
    ↓
eventBus.publish('tree:regenerate')
    ↓
FractalTree.regenerate()
    ↓
eventBus.publish('tree:regenerated', {...})
```

---

## ✨ 架构优势

### 1. **关注点分离**
- 分形计算与风力物理完全解耦
- 可独立替换或修改任一模块而不影响其他

### 2. **可测试性**
- 每个模块可单独实例化和测试
- 可 mock EventBus 进行单元测试

### 3. **可扩展性**
- 易于添加新模块（如：重力系统、音效系统、着色器系统等）
- 只需订阅/发布事件即可集成

### 4. **并行开发**
- 不同开发者可同时开发不同模块
- 只需约定事件接口即可

---

## 🎯 扩展指南

### 添加新模块示例

```javascript
class GravitySystem {
    constructor() {
        eventBus.subscribe('simulation:tick', (deltaTime) => {
            this.applyGravity(deltaTime);
        });
    }
    
    applyGravity(deltaTime) {
        // 重力计算...
        eventBus.publish('gravity:applied', { force: ... });
    }
}
```

### 扩展现有模块

```javascript
// 在 FractalTree 中添加新效果
eventBus.subscribe('gravity:applied', (data) => {
    this.applyGravityToBranches(data.force);
});
```

---

## 📊 性能优化

### 当前优化
- 事件发布是同步的，避免异步开销
- 使用 filter 替代 splice 进行数组操作
- 防抖处理参数更新，避免频繁重绘

### 建议优化
1. **事件命名空间**: 如 `wind.*`, `tree.*` 便于批量取消
2. **事件优先级**: 重要事件优先处理
3. **弱引用回调**: 避免内存泄漏
4. **批量发布**: 将多个事件合并发布

---

## 🧪 调试技巧

### 启用调试模式
```javascript
eventBus.enableDebug();
```

### 监控所有事件
```javascript
const originalPublish = eventBus.publish;
eventBus.publish = function(eventName, data) {
    console.log(`📡 [${eventName}]`, data);
    originalPublish.call(this, eventName, data);
};
```

### 性能监控
```javascript
console.time('frame');
eventBus.subscribe('simulation:tick', () => {
    console.timeEnd('frame');
    console.time('frame');
});
```

---

## 📁 文件结构

```
frontend/
├── index_modular.html     # 模块化入口页面
├── style.css              # 样式
└── modules/
    ├── EventBus.js        # 事件总线 (核心)
    ├── FractalTree.js     # 分形树模块
    ├── WindSimulator.js   # 风力模拟模块
    ├── ParticleSystem.js  # 粒子系统模块
    └── app.js             # 主应用 (组装器)
```

---

## 🔚 总结

此架构通过**事件驱动**实现了真正的模块化，解决了原先"分形计算与风场物理耦合"的问题。每个模块：

✅ **单一职责** - 只做一件事  
✅ **独立可测** - 可单独测试  
✅ **松耦合** - 通过事件通信，无直接依赖  
✅ **可扩展** - 易于添加新功能

这是一个典型的**发布-订阅模式**在前端图形应用中的成功实践！
