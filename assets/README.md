# 🎨 游戏资源目录说明

## 📂 目录结构

```
assets/
├── images/              # 图片资源
│   ├── heroes/         # 英雄相关图片
│   ├── monsters/       # 怪物相关图片
│   ├── ui/             # UI界面元素
│   ├── backgrounds/    # 背景图片
│   ├── effects/        # 特效图片
│   └── artifacts/      # 神器图标
│
├── audio/              # 音频资源
│   ├── bgm/           # 背景音乐
│   ├── sfx/           # 音效
│   └── voice/         # 语音文件
│
└── fonts/              # 字体文件
```

---

## 🖼️ 图片资源规格

### 1. 英雄图片 (`images/heroes/`)

#### 推荐尺寸
- **英雄图片（卡片+头像通用）**: `200x200px` (正方形，便于多场景使用)
  - 用于商店卡片显示
  - 用于战斗场上的英雄头像
  - 可根据需要缩放
- **英雄技能图标**: `64x64px` 或 `80x80px`
- **星级图标**: `24x24px` (单个星星)

💡 **设计建议**：
- 使用正方形 `200x200px` 可以灵活适配各种场景
- 图片应包含透明背景（PNG格式）
- 品质边框由代码动态添加，无需在图片中包含

#### 命名规范
```
hero_[英雄名].png
例如: hero_zhangfei.png
      hero_guanyu.png
      hero_zhaoyun.png

说明：不需要按星级分别制作图片，星级通过代码显示星星图标

skill_[英雄名]_[技能名].png
例如: skill_zhangfei_roar.png
      skill_guanyu_slash.png
```

#### 品质颜色参考
- ⚪ 白色(普通): `#FFFFFF` / `#F0F0F0`
- 🟢 绿色(优秀): `#2ECC71` / `#27AE60`
- 🔵 蓝色(稀有): `#3498DB` / `#2980B9`
- 🟣 紫色(史诗): `#9B59B6` / `#8E44AD`
- 🟠 橙色(传说): `#E67E22` / `#D35400`

---

### 2. 怪物图片 (`images/monsters/`)

#### 推荐尺寸
- **普通怪物**: `120x120px` 到 `160x160px`
- **Boss怪物**: `200x200px` 到 `240x240px`
- **怪物图标**: `64x64px` (小型显示)

#### 命名规范
```
monster_[怪物名]_[编号].png
例如: monster_bandit_01.png
      monster_wolf_01.png

boss_[Boss名]_[关卡].png
例如: boss_wildboar_05.png
      boss_ogre_10.png
```

---

### 3. UI元素 (`images/ui/`)

#### 推荐尺寸
**按钮**
- 小按钮: `120x40px`
- 中按钮: `180x60px`
- 大按钮: `240x80px`

**其他UI元素**
- 血条: `100x12px` (底图和填充图)
- 金币图标: `32x32px` 或 `48x48px`
- 经验条: `300x20px`
- 格子边框: `100x100px`
- 面板背景: `400x300px` 到 `800x600px`

#### 命名规范
```
btn_[功能]_[状态].png
例如: btn_battle_normal.png
      btn_battle_hover.png
      btn_battle_pressed.png
      btn_battle_disabled.png

icon_[名称].png
例如: icon_gold.png
      icon_exp.png
      icon_level.png

panel_[名称].png
例如: panel_shop.png
      panel_result.png
```

---

### 4. 背景图片 (`images/backgrounds/`)

#### 推荐尺寸
- **游戏主背景**: `1280x720px` (与画布尺寸一致)
- **战斗区背景**: `800x400px`
- **商店区背景**: `1000x200px`
- **模糊背景**: `1280x720px` (用于弹窗遮罩)

#### 命名规范
```
bg_[场景名].jpg/png
例如: bg_main.jpg
      bg_battle.png
      bg_shop.png
```

---

### 5. 特效图片 (`images/effects/`)

#### 推荐尺寸
- **攻击特效**: `128x128px` 到 `256x256px`
- **技能特效**: `256x256px` 到 `512x512px`
- **升级光效**: `200x200px`
- **粒子素材**: `32x32px` 到 `64x64px`
- **序列帧动画**: 统一尺寸，按帧编号

#### 命名规范
```
effect_[类型]_[名称].png
例如: effect_attack_slash.png
      effect_skill_fire.png
      effect_levelup.png

particle_[类型].png
例如: particle_star.png
      particle_spark.png

anim_[动画名]_[帧数].png
例如: anim_explosion_01.png
      anim_explosion_02.png
      anim_explosion_03.png
```

---

### 6. 神器图标 (`images/artifacts/`)

#### 推荐尺寸
- **神器图标**: `80x80px` 或 `100x100px`
- **神器边框**: `100x100px` (带品质光效)

#### 命名规范
```
artifact_[神器名].png
例如: artifact_tiger_roar.png
      artifact_yitian_sword.png
      artifact_bagua_array.png
```

---

## 🎵 音频资源规格

### 1. 背景音乐 (`audio/bgm/`)

#### 规格要求
- **格式**: `.mp3` 或 `.ogg`
- **码率**: `128kbps` 到 `192kbps`
- **采样率**: `44.1kHz`
- **声道**: 立体声
- **特性**: 需要无缝循环

#### 命名规范
```
bgm_[场景].mp3
例如: bgm_main.mp3
      bgm_battle.mp3
      bgm_shop.mp3
      bgm_victory.mp3
      bgm_defeat.mp3
```

---

### 2. 音效 (`audio/sfx/`)

#### 规格要求
- **格式**: `.mp3` 或 `.wav`
- **码率**: `64kbps` 到 `128kbps`
- **采样率**: `44.1kHz`
- **时长**: 通常 `0.5s` 到 `3s`

#### 常见音效列表
```
sfx_[动作].mp3
例如: sfx_buy.mp3           # 购买英雄
      sfx_merge.mp3         # 合成英雄
      sfx_attack_melee.mp3  # 近战攻击
      sfx_attack_range.mp3  # 远程攻击
      sfx_skill_cast.mp3    # 技能释放
      sfx_damage.mp3        # 受伤
      sfx_death.mp3         # 死亡
      sfx_levelup.mp3       # 升级
      sfx_victory.mp3       # 胜利
      sfx_defeat.mp3        # 失败
      sfx_button_click.mp3  # 按钮点击
      sfx_coin.mp3          # 获得金币
      sfx_refresh.mp3       # 刷新商店
```

---

### 3. 语音 (`audio/voice/`)

#### 规格要求
- **格式**: `.mp3`
- **码率**: `96kbps` 到 `128kbps`
- **时长**: `1s` 到 `5s`

#### 命名规范
```
voice_[英雄名]_[动作].mp3
例如: voice_zhangfei_attack.mp3
      voice_zhangfei_skill.mp3
      voice_zhangfei_death.mp3
```

---

## 🔤 字体文件 (`fonts/`)

#### 推荐字体类型
- **标题字体**: 粗体、有力
- **正文字体**: 清晰、易读
- **数字字体**: 等宽字体

#### 格式要求
- **格式**: `.ttf` 或 `.otf`
- **支持**: 中文字符集

#### 命名规范
```
font_[用途].ttf
例如: font_title.ttf
      font_body.ttf
      font_number.ttf
```

---

## 📐 图片格式选择指南

| 用途 | 推荐格式 | 原因 |
|------|---------|------|
| 有透明通道的图片 | `.png` | 支持透明度 |
| 背景大图 | `.jpg` | 文件更小 |
| 动画序列帧 | `.png` | 质量好，支持透明 |
| 图标/UI元素 | `.png` | 清晰锐利 |
| 现代浏览器优化 | `.webp` | 更优压缩比 |

---

## 🎯 性能优化建议

### 1. 使用精灵图集 (Sprite Atlas)
将多个小图标合并成一张大图，减少HTTP请求：
```
atlas_heroes.png      # 所有英雄头像
atlas_ui_icons.png    # 所有UI图标
atlas_effects.png     # 所有特效帧
```

### 2. 图片压缩
- 使用工具: TinyPNG, ImageOptim
- 目标: 在不明显损失质量的情况下减小文件大小

### 3. 懒加载
- 非首屏资源延迟加载
- 按关卡加载对应怪物资源

### 4. 预加载关键资源
- 游戏启动时预加载常用资源
- 显示加载进度条

---

## 📝 资源清单模板

### 当前需要的资源

💡 **详细的资源清单请查看**: `ASSET_CHECKLIST.md`

#### 优先级 P0 (必需 - 游戏可玩)
- [ ] 5-10个核心英雄图片 (每个职业至少1个, 200×200px)
- [ ] 3-5个基础怪物图片 (120×120px)
- [ ] 游戏主背景 (1280×720px)
- [ ] 基础UI元素 (按钮、血条、金币图标)

#### 优先级 P1 (重要 - 体验完整)
- [ ] 所有45个英雄图片
- [ ] 所有25个怪物图片 (19普通 + 6Boss)
- [ ] 基础音效 (点击、攻击、购买)
- [ ] 血条和面板UI

#### 优先级 P2 (优化 - 锦上添花)
- [ ] 攻击和技能特效
- [ ] 背景音乐
- [ ] 更多音效
- [ ] 升级和合成特效

#### 优先级 P3 (可选)
- [ ] 英雄语音
- [ ] 粒子特效
- [ ] 动画序列帧

---

## 🎨 美术风格建议

### 整体风格
- **主题**: 三国题材
- **画风**: 可选择写实、Q版、水墨、像素等
- **色调**: 暖色调为主，符合三国氛围

### 配色方案
- **主色**: 金色 `#FFD700`、红色 `#DC143C`
- **辅色**: 黑色 `#2C3E50`、棕色 `#8B4513`
- **强调色**: 品质颜色 (白绿蓝紫橙)

---

## 🔗 资源获取渠道

### 免费资源网站
- **图片**: Freepik, Flaticon, Pixabay
- **音效**: Freesound, Zapsplat, OpenGameArt
- **音乐**: Incompetech, Purple Planet, Bensound
- **字体**: Google Fonts, DaFont

### AI生成工具
- **图片**: Midjourney, Stable Diffusion, DALL-E
- **音效**: ElevenLabs, Soundraw

### 付费资源
- **综合**: Unity Asset Store, Itch.io
- **音乐**: AudioJungle, Epidemic Sound

---

*文档版本: v1.0*  
*创建日期: 2025-11-06*  
*维护者: AI助手 ✨*

