# 📁 项目结构说明

## 目录结构

```
ikun_jiu_yeye/
│
├── index.html              # 游戏入口HTML文件
├── package.json            # npm配置文件
├── README.md              # 项目说明文档
├── GAME_GUIDE.md          # 游戏玩家指南
├── PROJECT_STRUCTURE.md   # 项目结构说明（本文件）
├── .gitignore             # Git忽略配置
│
├── assets/                # 游戏资源目录 ⭐新增
│   ├── README.md          # 资源说明文档
│   ├── images/            # 图片资源
│   │   ├── heroes/        # 英雄图片
│   │   ├── monsters/      # 怪物图片
│   │   ├── ui/            # UI元素
│   │   ├── backgrounds/   # 背景图
│   │   ├── effects/       # 特效图片
│   │   └── artifacts/     # 神器图标
│   ├── audio/             # 音频资源
│   │   ├── bgm/           # 背景音乐
│   │   ├── sfx/           # 音效
│   │   └── voice/         # 语音
│   └── fonts/             # 字体文件
│
├── docs/                  # 文档目录
│   ├── 游戏核心玩法设计.md
│   ├── 英雄图片生成Prompt.md
│   ├── hero_image_prompts.json
│   └── 项目完成总结.md
│
└── src/                   # 源代码目录
    ├── main.js            # 游戏启动入口
    ├── config.js          # 游戏配置文件
    │
    ├── models/            # 数据模型层
    │   ├── Hero.js        # 英雄类
    │   ├── Monster.js     # 怪物类
    │   └── GridCell.js    # 网格单元格类
    │
    ├── systems/           # 游戏系统层
    │   ├── BattleSystem.js   # 战斗系统
    │   ├── ShopSystem.js     # 商店系统
    │   ├── DragSystem.js     # 拖拽系统
    │   ├── UISystem.js       # UI系统
    │   ├── SkillSystem.js    # 技能系统
    │   ├── MergeSystem.js    # 合成系统
    │   └── ArtifactSystem.js # 神器系统
    │
    └── scenes/            # 游戏场景层
        └── GameScene.js   # 主游戏场景
```

## 文件说明

### 根目录文件

#### `index.html`
- 游戏入口文件
- 引入 Phaser.js CDN
- 按顺序加载所有 JavaScript 文件
- 包含游戏容器和基础样式

#### `package.json`
- npm项目配置
- 定义项目依赖
- 提供启动脚本（npm run dev）

#### `README.md`
- 项目介绍和说明
- 技术栈说明
- 快速开始指南
- 未来计划

#### `GAME_GUIDE.md`
- 详细的游戏玩法指南
- 规则说明
- 操作技巧
- 常见问题解答

#### `.gitignore`
- Git版本控制忽略配置
- 排除 node_modules 等文件

### src/ 目录

#### `main.js` - 游戏启动入口
**职责**：
- 创建 Phaser 游戏实例
- 配置游戏参数（分辨率、缩放等）
- 注册游戏场景

**主要内容**：
- Phaser 游戏配置对象
- 游戏实例创建
- 控制台输出游戏说明

#### `config.js` - 游戏配置
**职责**：
- 集中管理所有游戏配置
- 定义游戏常量和数据

**主要配置**：
- 画布尺寸（1280x720, 16:9）
- 战斗区配置（2行5列）
- 备战区配置（2行5列）
- 商店配置（5个槽位）
- 经济系统参数
- 英雄数据库（8个英雄）
- 怪物数据库（3种怪物）
- 颜色配置

### models/ - 数据模型层

#### `Hero.js` - 英雄类
**职责**：
- 管理英雄的所有属性和行为
- 处理英雄的显示和动画

**主要功能**：
- 英雄属性管理（生命、攻击、攻速等）
- 显示对象创建（卡片、血条、星级）
- 战斗行为（攻击、受伤、死亡）
- 拖拽交互支持
- 血条更新和伤害显示
- 英雄重置和销毁

**关键方法**：
- `constructor()` - 创建英雄实例
- `createDisplay()` - 创建显示对象
- `attackTarget()` - 攻击目标
- `takeDamage()` - 受到伤害
- `die()` - 死亡处理
- `reset()` - 重置状态

#### `Monster.js` - 怪物类
**职责**：
- 管理怪物的属性和行为
- 处理怪物的战斗逻辑

**主要功能**：
- 怪物属性管理
- 显示对象创建（圆形身体、emoji图标）
- 战斗行为（攻击、受伤、死亡）
- 死亡奖励发放
- 血条更新

**关键方法**：
- `constructor()` - 创建怪物实例
- `createDisplay()` - 创建显示对象
- `attackTarget()` - 攻击目标
- `takeDamage()` - 受到伤害
- `die()` - 死亡处理（给予奖励）

#### `GridCell.js` - 网格单元格类
**职责**：
- 管理棋盘格子的状态
- 提供格子占用和释放功能
- 支持拖拽放置

**主要功能**：
- 格子显示（背景、边框）
- 占用状态管理
- 拖拽目标支持
- 高亮效果
- 坐标管理

**关键方法**：
- `isEmpty()` - 检查是否为空（箭头函数简写）
- `occupy()` - 占据格子
- `clear()` - 清空格子
- `highlight()` - 高亮格子
- `getCenter()` - 获取中心坐标（箭头函数简写）

### systems/ - 游戏系统层

#### `BattleSystem.js` - 战斗系统
**职责**：
- 管理战斗流程
- 怪物生成和增强
- 战斗逻辑处理

**主要功能**：
- 开始战斗流程
- 随机生成怪物
- 根据回合增强怪物
- 寻找最近目标
- 判断战斗胜负
- 战斗奖励发放

**关键方法**：
- `startBattle()` - 开始战斗
- `spawnMonsters()` - 生成怪物
- `enhanceMonster()` - 增强怪物
- `battleLoop()` - 战斗循环
- `update()` - 每帧更新（AI逻辑）
- `findNearestTarget()` - 寻找最近目标
- `onBattleEnd()` - 战斗结束处理

#### `ShopSystem.js` - 商店系统
**职责**：
- 管理英雄池
- 处理英雄购买
- 商店刷新

**主要功能**：
- 商店UI创建
- 英雄卡片生成
- 购买逻辑验证
- 商店刷新
- 金币检查
- 库存管理
- 启用/禁用商店

**关键方法**：
- `init()` - 初始化商店
- `refreshShop()` - 刷新商店
- `createHeroCard()` - 创建英雄卡片
- `buyHero()` - 购买英雄
- `showMessage()` - 显示消息
- `enable()/disable()` - 启用/禁用商店

#### `DragSystem.js` - 拖拽系统
**职责**：
- 管理英雄拖拽
- 处理英雄放置
- 英雄回收功能

**主要功能**：
- 拖拽事件监听
- 回收区创建
- 格子高亮提示
- 英雄放置验证
- 区域切换（战斗区↔备战区）
- 英雄回收（出售）

**关键方法**：
- `setupDragListeners()` - 设置拖拽监听
- `placeHeroOnGrid()` - 放置英雄
- `recycleHero()` - 回收英雄
- `returnToOriginalPosition()` - 返回原位
- `highlightValidCells()` - 高亮有效格子

#### `UISystem.js` - UI系统
**职责**：
- 管理游戏界面
- 显示游戏信息
- 按钮交互

**主要功能**：
- 顶部信息栏（金币、等级、经验）
- 阶段指示器
- 开战按钮
- 升级特效
- 人数统计
- UI更新

**关键方法**：
- `createTopBar()` - 创建顶部栏
- `createBattleButton()` - 创建开战按钮
- `updateUI()` - 更新UI显示
- `showPhase()` - 显示阶段文字
- `showLevelUp()` - 显示升级特效
- `enable()/disableBattleButton()` - 启用/禁用按钮

### scenes/ - 游戏场景层

#### `GameScene.js` - 主游戏场景
**职责**：
- 整合所有系统
- 管理游戏流程
- 场景初始化

**主要功能**：
- 游戏状态管理
- 场景创建和初始化
- 系统整合
- 游戏循环
- 回合管理
- 游戏结束处理

**关键方法**：
- `create()` - 创建场景
- `createBackground()` - 创建背景
- `createGrids()` - 创建网格
- `update()` - 更新循环
- `startNewRound()` - 开始新回合
- `gameOver()` - 游戏结束

## 数据流

```
用户操作
    ↓
DragSystem / ShopSystem
    ↓
更新 GameState
    ↓
UISystem 显示更新
    ↓
BattleSystem 战斗处理
    ↓
Hero / Monster 实体更新
    ↓
GridCell 状态更新
    ↓
渲染到屏幕
```

## 代码特点

### 1. 模块化设计
- 清晰的职责划分
- 每个类负责单一功能
- 易于维护和扩展

### 2. 面向对象
- 使用ES6类语法
- 封装性良好
- 继承Phaser组件

### 3. 事件驱动
- 使用Phaser事件系统
- 拖拽事件监听
- 按钮点击事件

### 4. 配置化
- 所有参数集中在config.js
- 易于调整游戏平衡
- 便于添加新内容

### 5. 中文注释
- 每个函数都有中文注释
- 参数说明清晰
- 职责说明明确

### 6. 代码规范
- 箭头函数简写（单行函数）
- 统一的命名规范
- 合理的代码结构

## 扩展建议

### 添加新英雄
1. 在 `config.js` 的 `heroes` 数组中添加数据
2. 定义英雄属性（攻击、血量、价格等）

### 添加新怪物
1. 在 `config.js` 的 `monsters` 数组中添加数据
2. 定义怪物属性和奖励

### 添加新系统
1. 在 `src/systems/` 创建新的系统类
2. 在 `GameScene.js` 中初始化
3. 在 `index.html` 中引入脚本

### 添加技能系统
1. 扩展 `Hero` 类，添加技能属性
2. 在 `BattleSystem` 中添加技能触发逻辑
3. 创建技能特效

### 添加音效
1. 使用 Phaser 音频系统
2. 在战斗、购买等时机播放音效
3. 将音频文件放在 `assets/audio/` 目录下

### 添加游戏资源
1. 将图片资源放在 `assets/images/` 对应子目录
2. 参考 `assets/README.md` 了解详细的资源规格
3. 使用 Phaser 的 `load` 方法预加载资源
4. 遵循命名规范以便管理

## 性能优化

- 使用对象池管理英雄和怪物
- 合理控制战斗循环频率
- 及时销毁不需要的对象
- 使用精灵图集替代单独图片
- 压缩图片和音频资源
- 按需加载非关键资源

## 总结

这是一个完整的、模块化的自走棋游戏项目，代码结构清晰，易于理解和扩展。通过合理的架构设计，实现了游戏的核心功能，并预留了良好的扩展空间。

