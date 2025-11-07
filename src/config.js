/**
 * 游戏配置文件
 * 定义游戏的基础参数、英雄数据、怪物数据等
 */
const GameConfig = {
    // 游戏画布尺寸（16:9比例）
    width: 1280,
    height: 720,
    
    // 战斗区配置（自由活动区域）
    battleArea: {
        x: 100,
        y: 100,
        width: 700,
        height: 260,
        maxHeroes: 10 // 最大英雄数量
    },
    
    // 备战区配置（草图为一行10格，置于战斗区下方）
    prepArea: {
        rows: 1,
        cols: 10,
        cellSize: 70,
        // 居中计算： (1280 - (cols*cell + (cols-1)*gap)) / 2 = 254
        startX: 254,
        // 放在战斗区下方，留有间距
        startY: 380,
        gap: 8
    },
    
    // 商店英雄池配置（置于底部，避免与备战区重叠）
    shop: {
        slots: 5,
        // 居中摆放 5 张卡片（总宽 660），向右偏移留出左侧操作面板空间
        startX: 490,
        startY: 520,
        gap: 15,
        cardWidth: 120,
        cardHeight: 150,
        refreshCost: 2
    },
    
    // 游戏经济配置
    economy: {
        startGold: 15,   // 从10增加到15，让新手有更好的开局
        roundIncome: 5,
        winBonus: 3,
        sellRatio: 0.7, // 出售英雄返还70%金币
        expPerLevel: [0, 2, 6, 10, 20, 36, 56, 80, 110, 150], // 每级所需经验
        buyExpCost: 4,   // 购买经验消耗金币
        buyExpValue: 2,  // 购买一次获得经验
        // 利息系统
        interestRate: 10, // 每10金获得1金利息
        maxInterest: 6,   // 最大利息从5增加到6
        // 连胜连败奖励
        streakBonusStart: 2, // 连续2场开始奖励
        streakBonusPerRound: 1, // 每场增加1金
        maxStreakBonus: 3 // 最大连败奖励3金
    },
    
    // 品级配置
    rarity: {
        white: { name: '普通', color: 0xCCCCCC, cost: 1 },
        green: { name: '优秀', color: 0x2ecc71, cost: 2 },
        blue: { name: '稀有', color: 0x3498db, cost: 3 },
        purple: { name: '史诗', color: 0x9b59b6, cost: 4 },
        orange: { name: '传说', color: 0xe67e22, cost: 5 }
    },
    
    // 品级刷新概率（根据玩家等级）
    rarityProbability: {
        1: { white: 100, green: 0, blue: 0, purple: 0, orange: 0 },
        2: { white: 70, green: 30, blue: 0, purple: 0, orange: 0 },
        3: { white: 50, green: 35, blue: 13, purple: 2, orange: 0 },
        4: { white: 40, green: 35, blue: 20, purple: 5, orange: 0 },
        5: { white: 30, green: 30, blue: 25, purple: 10, orange: 5 },
        6: { white: 25, green: 30, blue: 25, purple: 15, orange: 5 },
        7: { white: 20, green: 25, blue: 25, purple: 20, orange: 10 },
        8: { white: 15, green: 25, blue: 25, purple: 25, orange: 10 },
        9: { white: 10, green: 20, blue: 25, purple: 30, orange: 15 },
        10: { white: 5, green: 15, blue: 25, purple: 35, orange: 20 }
    },
    
    // 职业配置
    classes: {
        tank: { name: '坦克', icon: '🛡️' },
        warrior: { name: '近战', icon: '⚔️' },
        archer: { name: '射手', icon: '🏹' },
        mage: { name: '法师', icon: '🔮' },
        healer: { name: '牧师', icon: '✨' }
    },
    
    // 英雄数据库（根据设计文档）
    heroes: [
        // === 坦克型英雄 ===
        // 白色（1金）
        { id: 1, name: '张飞', class: 'tank', rarity: 'white', cost: 1, hp: 800, attack: 15, attackSpeed: 0.8, range: 1, star: 1, skill: '怒吼', skillDesc: '嘲讽周围敌人' },
        { id: 2, name: '牛金', class: 'tank', rarity: 'white', cost: 1, hp: 750, attack: 12, attackSpeed: 0.7, range: 1, star: 1, skill: '铁壁', skillDesc: '短时间减伤50%' },
        // 绿色（2金）
        { id: 3, name: '许褚', class: 'tank', rarity: 'green', cost: 2, hp: 1000, attack: 18, attackSpeed: 0.9, range: 1, star: 1, skill: '裸衣斗马超', skillDesc: '提升防御和攻击' },
        { id: 4, name: '典韦', class: 'tank', rarity: 'green', cost: 2, hp: 950, attack: 20, attackSpeed: 0.85, range: 1, star: 1, skill: '古之恶来', skillDesc: '濒死时狂暴' },
        // 蓝色（3金）
        { id: 5, name: '关羽', class: 'tank', rarity: 'blue', cost: 3, hp: 1200, attack: 25, attackSpeed: 1.0, range: 1, star: 1, skill: '青龙偃月', skillDesc: '范围横扫' },
        { id: 6, name: '夏侯惇', class: 'tank', rarity: 'blue', cost: 3, hp: 1150, attack: 22, attackSpeed: 0.95, range: 1, star: 1, skill: '拔矢啖睛', skillDesc: '受伤反击' },
        // 紫色（4金）
        { id: 7, name: '赵云', class: 'tank', rarity: 'purple', cost: 4, hp: 1400, attack: 30, attackSpeed: 1.1, range: 1, star: 1, skill: '七进七出', skillDesc: '冲锋突刺' },
        { id: 8, name: '吕布', class: 'tank', rarity: 'purple', cost: 4, hp: 1350, attack: 35, attackSpeed: 1.15, range: 1, star: 1, skill: '无双', skillDesc: '攻击多个目标' },
        // 橙色（5金）
        { id: 9, name: '关羽·神威', class: 'tank', rarity: 'orange', cost: 5, hp: 1800, attack: 40, attackSpeed: 1.2, range: 1, star: 1, skill: '过五关斩六将', skillDesc: '连续斩击' },
        
        // === 近战型英雄 ===
        // 白色（1金）
        { id: 10, name: '周泰', class: 'warrior', rarity: 'white', cost: 1, hp: 600, attack: 20, attackSpeed: 1.0, range: 1, star: 1, skill: '奋战', skillDesc: '濒死时回血' },
        { id: 11, name: '魏延', class: 'warrior', rarity: 'white', cost: 1, hp: 650, attack: 22, attackSpeed: 1.1, range: 1, star: 1, skill: '狂骨', skillDesc: '击杀回血' },
        // 绿色（2金）
        { id: 12, name: '夏侯渊', class: 'warrior', rarity: 'green', cost: 2, hp: 700, attack: 28, attackSpeed: 1.4, range: 1, star: 1, skill: '神速', skillDesc: '攻击速度提升' },
        { id: 13, name: '太史慈', class: 'warrior', rarity: 'green', cost: 2, hp: 720, attack: 26, attackSpeed: 1.2, range: 1, star: 1, skill: '天义', skillDesc: '单体爆发' },
        // 蓝色（3金）
        { id: 14, name: '甘宁', class: 'warrior', rarity: 'blue', cost: 3, hp: 800, attack: 32, attackSpeed: 1.3, range: 1, star: 1, skill: '奇袭', skillDesc: '暴击几率提升' },
        { id: 15, name: '马超', class: 'warrior', rarity: 'blue', cost: 3, hp: 850, attack: 35, attackSpeed: 1.35, range: 1, star: 1, skill: '铁骑', skillDesc: '冲锋伤害' },
        // 紫色（4金）
        { id: 16, name: '关羽·武圣', class: 'warrior', rarity: 'purple', cost: 4, hp: 950, attack: 40, attackSpeed: 1.4, range: 1, star: 1, skill: '武圣', skillDesc: '无视部分防御' },
        { id: 17, name: '张辽', class: 'warrior', rarity: 'purple', cost: 4, hp: 900, attack: 38, attackSpeed: 1.5, range: 1, star: 1, skill: '突袭', skillDesc: '快速击杀后排' },
        // 橙色（5金）
        { id: 18, name: '吕布·战神', class: 'warrior', rarity: 'orange', cost: 5, hp: 1100, attack: 50, attackSpeed: 1.6, range: 1, star: 1, skill: '天下无双', skillDesc: '范围斩杀' },
        
        // === 射手型英雄 ===
        // 白色（1金）
        { id: 19, name: '黄忠', class: 'archer', rarity: 'white', cost: 1, hp: 400, attack: 25, attackSpeed: 1.0, range: 4, star: 1, skill: '精准', skillDesc: '提升命中' },
        { id: 20, name: '廖化', class: 'archer', rarity: 'white', cost: 1, hp: 450, attack: 22, attackSpeed: 0.9, range: 4, star: 1, skill: '老将', skillDesc: '攻击渐强' },
        // 绿色（2金）
        { id: 21, name: '太史慈·神箭', class: 'archer', rarity: 'green', cost: 2, hp: 500, attack: 30, attackSpeed: 1.2, range: 4, star: 1, skill: '连射', skillDesc: '攻击2次' },
        { id: 22, name: '张郃', class: 'archer', rarity: 'green', cost: 2, hp: 480, attack: 28, attackSpeed: 1.15, range: 4, star: 1, skill: '巧变', skillDesc: '切换目标快' },
        // 蓝色（3金）
        { id: 23, name: '黄忠·老当益壮', class: 'archer', rarity: 'blue', cost: 3, hp: 550, attack: 38, attackSpeed: 1.3, range: 4, star: 1, skill: '烈弓', skillDesc: '远距爆发' },
        { id: 24, name: '孙尚香', class: 'archer', rarity: 'blue', cost: 3, hp: 520, attack: 35, attackSpeed: 1.25, range: 4, star: 1, skill: '结姻', skillDesc: '友军增益' },
        // 紫色（4金）
        { id: 25, name: '吕蒙', class: 'archer', rarity: 'purple', cost: 4, hp: 600, attack: 42, attackSpeed: 1.4, range: 4, star: 1, skill: '白衣渡江', skillDesc: '穿透攻击' },
        { id: 26, name: '陆逊', class: 'archer', rarity: 'purple', cost: 4, hp: 580, attack: 40, attackSpeed: 1.35, range: 4, star: 1, skill: '火计', skillDesc: 'AOE伤害' },
        // 橙色（5金）
        { id: 27, name: '诸葛亮·羽扇纶巾', class: 'archer', rarity: 'orange', cost: 5, hp: 650, attack: 48, attackSpeed: 1.5, range: 4, star: 1, skill: '连弩', skillDesc: '多重射击' },
        
        // === 法师型英雄 ===
        // 白色（1金）
        { id: 28, name: '左慈', class: 'mage', rarity: 'white', cost: 1, hp: 350, attack: 18, attackSpeed: 0.8, range: 2, star: 1, skill: '妖术', skillDesc: '随机debuff' },
        { id: 29, name: '于吉', class: 'mage', rarity: 'white', cost: 1, hp: 380, attack: 20, attackSpeed: 0.85, range: 2, star: 1, skill: '蛊惑', skillDesc: '降低敌方攻击' },
        // 绿色（2金）
        { id: 30, name: '貂蝉', class: 'mage', rarity: 'green', cost: 2, hp: 450, attack: 25, attackSpeed: 1.0, range: 2, star: 1, skill: '离间', skillDesc: '敌方混乱' },
        { id: 31, name: '蔡文姬', class: 'mage', rarity: 'green', cost: 2, hp: 420, attack: 22, attackSpeed: 0.95, range: 2, star: 1, skill: '胡笳', skillDesc: '范围减速' },
        // 蓝色（3金）
        { id: 32, name: '诸葛亮', class: 'mage', rarity: 'blue', cost: 3, hp: 500, attack: 32, attackSpeed: 1.1, range: 2, star: 1, skill: '火计', skillDesc: '范围灼烧' },
        { id: 33, name: '司马懿', class: 'mage', rarity: 'blue', cost: 3, hp: 520, attack: 30, attackSpeed: 1.05, range: 2, star: 1, skill: '鬼谋', skillDesc: 'AOE伤害' },
        // 紫色（4金）
        { id: 34, name: '庞统', class: 'mage', rarity: 'purple', cost: 4, hp: 580, attack: 38, attackSpeed: 1.2, range: 2, star: 1, skill: '连环', skillDesc: '链式伤害' },
        { id: 35, name: '郭嘉', class: 'mage', rarity: 'purple', cost: 4, hp: 560, attack: 35, attackSpeed: 1.15, range: 2, star: 1, skill: '天妒', skillDesc: '大范围AOE' },
        // 橙色（5金）
        { id: 36, name: '诸葛亮·七星灯', class: 'mage', rarity: 'orange', cost: 5, hp: 700, attack: 45, attackSpeed: 1.3, range: 2, star: 1, skill: '八卦阵', skillDesc: '全屏伤害+控制' },
        
        // === 牧师型英雄 ===
        // 白色（1金）
        { id: 37, name: '华佗', class: 'healer', rarity: 'white', cost: 1, hp: 400, attack: 8, attackSpeed: 0.8, range: 2, star: 1, skill: '医术', skillDesc: '单体治疗' },
        { id: 38, name: '吉平', class: 'healer', rarity: 'white', cost: 1, hp: 380, attack: 5, attackSpeed: 0.7, range: 2, star: 1, skill: '药剂', skillDesc: '持续回血' },
        // 绿色（2金）
        { id: 39, name: '甄姬', class: 'healer', rarity: 'green', cost: 2, hp: 450, attack: 10, attackSpeed: 0.9, range: 2, star: 1, skill: '洛神', skillDesc: '范围治疗' },
        { id: 40, name: '大乔', class: 'healer', rarity: 'green', cost: 2, hp: 480, attack: 12, attackSpeed: 0.95, range: 2, star: 1, skill: '国色', skillDesc: '友军增益' },
        // 蓝色（3金）
        { id: 41, name: '小乔', class: 'healer', rarity: 'blue', cost: 3, hp: 520, attack: 15, attackSpeed: 1.0, range: 2, star: 1, skill: '天香', skillDesc: '复活友军' },
        { id: 42, name: '孙尚香·枭姬', class: 'healer', rarity: 'blue', cost: 3, hp: 500, attack: 18, attackSpeed: 1.05, range: 2, star: 1, skill: '枭姬', skillDesc: '治疗+攻击' },
        // 紫色（4金）
        { id: 43, name: '貂蝉·倾国', class: 'healer', rarity: 'purple', cost: 4, hp: 600, attack: 20, attackSpeed: 1.1, range: 2, star: 1, skill: '闭月', skillDesc: '全体治疗+护盾' },
        { id: 44, name: '蔡文姬·归汉', class: 'healer', rarity: 'purple', cost: 4, hp: 580, attack: 18, attackSpeed: 1.05, range: 2, star: 1, skill: '悲歌', skillDesc: '复活+群疗' },
        // 橙色（5金）
        { id: 45, name: '华佗·神医', class: 'healer', rarity: 'orange', cost: 5, hp: 700, attack: 22, attackSpeed: 1.2, range: 2, star: 1, skill: '回天术', skillDesc: '满血复活+全体治疗' }
    ],
    
    // 怪物配置（30关，6个Boss）
    monsters: {
        // 第1-5关：入门阶段
        normal_1_5: [
            { id: 1, name: '山贼', hp: 200, attack: 10, attackSpeed: 1.0, gold: 2, exp: 1, color: 0x8B4513, isBoss: false },
            { id: 2, name: '野狼', hp: 150, attack: 15, attackSpeed: 1.3, gold: 2, exp: 1, color: 0x696969, isBoss: false },
            // 远程：基础射程倍数为4（与射手一致），开启投射物
            { id: 3, name: '弓箭手', hp: 120, attack: 12, attackSpeed: 1.1, gold: 2, exp: 1, color: 0x2F4F4F, isBoss: false, ranged: true, range: 4 }
        ],
        boss_5: { id: 101, name: '巨型野猪王', hp: 1500, attack: 30, attackSpeed: 0.9, gold: 12, exp: 5, color: 0xFF4500, isBoss: true },
        
        // 第6-10关：进阶阶段
        normal_6_10: [
            { id: 4, name: '黄巾力士', hp: 400, attack: 20, attackSpeed: 0.9, gold: 3, exp: 2, color: 0xFFD700, isBoss: false },
            // 远程：法系远程，射程倍数3
            { id: 5, name: '妖术师', hp: 250, attack: 18, attackSpeed: 1.2, gold: 3, exp: 2, color: 0x9370DB, isBoss: false, ranged: true, range: 3 },
            { id: 6, name: '盾兵', hp: 500, attack: 15, attackSpeed: 0.8, gold: 3, exp: 2, color: 0x708090, isBoss: false }
        ],
        boss_10: { id: 102, name: '双头食人魔', hp: 3500, attack: 45, attackSpeed: 1.0, gold: 15, exp: 8, color: 0x8B0000, isBoss: true },
        
        // 第11-15关：精英阶段
        normal_11_15: [
            { id: 7, name: '西凉铁骑', hp: 600, attack: 35, attackSpeed: 1.1, gold: 4, exp: 3, color: 0x8B4500, isBoss: false },
            // 远程：攻城器械，射程倍数4
            { id: 8, name: '弩车', hp: 400, attack: 40, attackSpeed: 0.9, gold: 4, exp: 3, color: 0x2F4F2F, isBoss: false, ranged: true, range: 4 },
            { id: 9, name: '狂战士', hp: 550, attack: 45, attackSpeed: 1.2, gold: 4, exp: 3, color: 0xDC143C, isBoss: false }
        ],
        boss_15: { id: 103, name: '炎魔领主', hp: 7000, attack: 75, attackSpeed: 1.1, gold: 18, exp: 12, color: 0xFF0000, isBoss: true },
        
        // 第16-20关：困难阶段
        normal_16_20: [
            { id: 10, name: '虎豹骑', hp: 800, attack: 50, attackSpeed: 1.3, gold: 5, exp: 4, color: 0xFF8C00, isBoss: false },
            { id: 11, name: '藤甲兵', hp: 1000, attack: 30, attackSpeed: 0.7, gold: 5, exp: 4, color: 0x228B22, isBoss: false },
            // 远程：施毒者，射程倍数3
            { id: 12, name: '毒师', hp: 500, attack: 35, attackSpeed: 1.1, gold: 5, exp: 4, color: 0x9932CC, isBoss: false, ranged: true, range: 3 }
        ],
        boss_20: { id: 104, name: '寒冰巨龙', hp: 10000, attack: 90, attackSpeed: 1.0, gold: 22, exp: 15, color: 0x4169E1, isBoss: true },
        
        // 第21-25关：噩梦阶段
        normal_21_25: [
            { id: 13, name: '陷阵营', hp: 1200, attack: 65, attackSpeed: 1.2, gold: 6, exp: 5, color: 0x800000, isBoss: false },
            // 远程：射手高攻速，射程倍数4
            { id: 14, name: '连弩手', hp: 700, attack: 50, attackSpeed: 1.5, gold: 6, exp: 5, color: 0x556B2F, isBoss: false, ranged: true, range: 4 },
            // 远程：法术师，射程倍数3
            { id: 15, name: '符咒师', hp: 600, attack: 45, attackSpeed: 1.3, gold: 6, exp: 5, color: 0x8B008B, isBoss: false, ranged: true, range: 3 }
        ],
        boss_25: { id: 105, name: '暗影魔君', hp: 12000, attack: 100, attackSpeed: 1.2, gold: 25, exp: 20, color: 0x191970, isBoss: true },
        
        // 第26-30关：地狱阶段
        normal_26_30: [
            { id: 16, name: '魔化士兵', hp: 1500, attack: 80, attackSpeed: 1.1, gold: 8, exp: 6, color: 0x4B0082, isBoss: false },
            // 远程：高伤弓手，射程倍数4
            { id: 17, name: '亡灵弓手', hp: 1000, attack: 70, attackSpeed: 1.4, gold: 8, exp: 6, color: 0x2F4F4F, isBoss: false, ranged: true, range: 4 },
            { id: 18, name: '暗影刺客', hp: 800, attack: 120, attackSpeed: 1.6, gold: 8, exp: 6, color: 0x000000, isBoss: false },
            { id: 19, name: '巨盾兵', hp: 2000, attack: 40, attackSpeed: 0.6, gold: 8, exp: 6, color: 0xA9A9A9, isBoss: false }
        ],
        boss_30: { id: 106, name: '混沌魔神', hp: 18000, attack: 130, attackSpeed: 1.3, gold: 30, exp: 30, color: 0x8B0000, isBoss: true }
    },
    
    // 关卡怪物数量配置
    stageMonsterCount: {
        '1-5': { min: 3, max: 5 },
        '6-10': { min: 5, max: 7 },
        '11-15': { min: 6, max: 9 },
        '16-20': { min: 8, max: 11 },
        '21-25': { min: 9, max: 13 },
        '26-30': { min: 10, max: 15 }
    },
    
    // 战斗配置
    battle: {
        prepTime: 30000, // 准备时间30秒
        monsterCount: 3, // 每回合怪物数量
        attackInterval: 1000, // 基础攻击间隔
        moveSpeed: 80, // 移动速度(像素/秒)
        chaseRange: 500, // 追击范围
        attackRange: 60 // 攻击范围
    },

    // 渲染配置与人群行为（避免单位遮挡与重叠）
    rendering: {
        depthSortByY: true, // 按 y 值排序渲染层级
        // Boss显示缩放（相对于普通怪物），用于增强压迫感
        bossScale: 1.9
    },

    // UI 配置（头像尺寸与战斗区缩放）
    ui: {
        // 战斗与备战共用的英雄头像显示边长（像素）
        heroImageSize: 56,
        // 战斗区整体缩放（使单位更大更清晰）
        battleHeroScale: 1.25,
        // 拖拽命中区域与光晕尺寸（已有代码会使用，保留默认值）
        dragHitSize: 110,
        dragHaloRadius: 110
    },

    // 简易人群学：邻居分离力（软碰撞）
    crowd: {
        separationEnabled: true,      // 启用邻居分离力
        separationRadius: 28,         // 期望最小间距（像素）
        separationStrength: 80,       // 分离力强度（像素/秒）
        spatialHashCellSize: 48,      // 空间网格单元尺寸（像素）
        maxSeparationSpeed: 140       // 分离矫正的最大速度限制（像素/秒）
    },
    
    // 颜色配置
    colors: {
        background: 0x2c3e50,
        battleArea: 0x34495e,
        prepArea: 0x4a4035, // 深棕色，与石板背景协调
        shopBg: 0x3d3529, // 温暖的深棕色
        uiText: 0xffffff,
        gold: 0xffd700,
        exp: 0x3498db,
        health: 0xe74c3c,
        border: 0x8B7355, // 浅棕色边框
        cellEmpty: 0x5a4d3f, // 棕灰色
        cellOccupied: 0x27ae60
    },

    /**
     * 英雄名称到贴图键名的映射（键名同文件名去掉扩展名）
     * 说明：为确保与美术资源严格对应，这里使用手工映射，缺失项将回退到 hero_default
     */
    heroImageMap: {
        // 坦克
        '张飞': 'hero_zhangfei_white',
        '牛金': 'hero_niujin_white',
        '许褚': 'hero_xuchu_green',
        '典韦': 'hero_dianwei_green',
        '关羽': 'hero_guanyu_blue',
        '夏侯惇': 'hero_xiahoudun_blue',
        '赵云': 'hero_zhaoyun_purple',
        '吕布': 'hero_lvbu_purple',
        '关羽·神威': 'hero_guanyu_divine_orange',

        // 近战
        '周泰': 'hero_zhoutai_white',
        '魏延': 'hero_weiyan_white',
        '夏侯渊': 'hero_xiahouyuan_green',
        '太史慈': 'hero_taishici_green',
        '甘宁': 'hero_ganning_blue',
        '马超': 'hero_machao_blue',
        '关羽·武圣': 'hero_guanyu_warsaint_purple',
        '张辽': 'hero_zhangliao_purple',
        '吕布·战神': 'hero_lvbu_wargod_orange',

        // 射手
        '黄忠': 'hero_huangzhong_white',
        '廖化': 'hero_liaohua_white',
        '太史慈·神箭': 'hero_taishici_archer_green',
        '张郃': 'hero_zhanghe_green',
        '黄忠·老当益壮': 'hero_huangzhong_veteran_blue',
        '孙尚香': 'hero_sunshangxiang_blue',
        '吕蒙': 'hero_lvmeng_purple',
        '陆逊': 'hero_luxun_purple',
        '诸葛亮·羽扇纶巾': 'hero_zhugeliang_featherfan_orange',

        // 法师
        '左慈': 'hero_zuoci_white',
        '于吉': 'hero_yuji_white',
        '貂蝉': 'hero_diaochan_green',
        '蔡文姬': 'hero_caiwenji_green',
        '诸葛亮': 'hero_zhugeliang_blue',
        '司马懿': 'hero_simayi_blue',
        '庞统': 'hero_pangtong_purple',
        '郭嘉': 'hero_guojia_purple',
        '诸葛亮·七星灯': 'hero_zhugeliang_sevenstars_orange',

        // 牧师
        '华佗': 'hero_huatuo_white',
        '吉平': 'hero_jiping_white',
        '甄姬': 'hero_zhenji_green',
        '大乔': 'hero_daqiao_green',
        '小乔': 'hero_xiaoqiao_blue',
        '孙尚香·枭姬': 'hero_sunshangxiang_valiant_blue',
        '貂蝉·倾国': 'hero_diaochan_devastating_purple',
        '蔡文姬·归汉': 'hero_caiwenji_return_purple',
        '华佗·神医': 'hero_huatuo_divine_orange'
    },

    /**
     * 获取英雄贴图键名
     * @param {string} heroName 英雄中文名（与 GameConfig.heroes 中 name 一致）
     * @returns {string} 贴图键名（用于 this.add.image 的 key）
     */
    getHeroTextureKeyByName(heroName) {
        return (this.heroImageMap && this.heroImageMap[heroName]) ? this.heroImageMap[heroName] : 'hero_default';
    },

    /**
     * 怪物名称到贴图键名的映射（键名同文件名去掉扩展名）
     * 说明：与 docs/怪物图片生成Prompt.md 中的素材文件名一一对应
     */
    monsterImageMap: {
        // 普通小怪（1-5）
        '山贼': 'monster_shanzei',
        '野狼': 'monster_yelang',
        '弓箭手': 'monster_gongjiangshou',

        // Boss（第5关）
        '巨型野猪王': 'monster_boss_yezhuking',

        // 普通小怪（6-10）
        '黄巾力士': 'monster_huangjinlishi',
        '妖术师': 'monster_yaoshushi',
        '盾兵': 'monster_dunbing',

        // Boss（第10关）
        '双头食人魔': 'monster_boss_shuangtoumo',

        // 普通小怪（11-15）
        '西凉铁骑': 'monster_xiliangtieqi',
        '弩车': 'monster_nuche',
        '狂战士': 'monster_kuangzhanshi',

        // Boss（第15关）
        '炎魔领主': 'monster_boss_yanmolingzhu',

        // 普通小怪（16-20）
        '虎豹骑': 'monster_hubaoqi',
        '藤甲兵': 'monster_tengjiabing',
        '毒师': 'monster_dushi',

        // Boss（第20关）
        '寒冰巨龙': 'monster_boss_hanbingjulong',

        // 普通小怪（21-25）
        '陷阵营': 'monster_xianzhengying',
        '连弩手': 'monster_liannushou',
        '符咒师': 'monster_fuzhoushi',

        // Boss（第25关）
        '暗影魔君': 'monster_boss_anyingmojun',

        // 普通小怪（26-30）
        '魔化士兵': 'monster_mohuashibing',
        '亡灵弓手': 'monster_wanlinggongshou',
        '暗影刺客': 'monster_anyingcike',
        '巨盾兵': 'monster_judunbing',

        // Boss（第30关）
        '混沌魔神': 'monster_boss_hundunmoshen'
    },

    /**
     * 获取怪物贴图键名
     * @param {string} monsterName 怪物中文名（与 GameConfig.monsters 中 name 一致）
     * @returns {string|null} 贴图键名（用于 this.add.image 的 key），未找到返回 null
     */
    getMonsterTextureKeyByName(monsterName) {
        return (this.monsterImageMap && this.monsterImageMap[monsterName]) ? this.monsterImageMap[monsterName] : null;
    },

    /**
     * 神器名称到贴图键名的映射（键名同文件名去掉扩展名）
     * 说明：与 assets/images/artifacts 中的素材文件名一一对应
     */
    artifactImageMap: {
        '虎啸龙吟': 'item_huxiaolongyin',
        '倚天剑': 'item_yitianjian',
        '方天画戟': 'item_fangtianhualji',
        '青龙偃月刀': 'item_qinglongyanyuedao',
        '七星刀': 'item_qixingdao',
        '草船借箭': 'item_caochuanjianjian',
        '借东风': 'item_jiedongfeng',
        '单骑救主': 'item_danqijiuzhu',
        '奇袭': 'item_qixi',
        '天命': 'item_tianming',
        '无双乱舞': 'item_wushuangluanwu'
    },

    /**
     * 获取神器贴图键名
     * @param {string} artifactName 神器中文名
     * @returns {string|null} 贴图键名（用于 this.add.image 的 key），未找到返回 null
     */
    getArtifactTextureKeyByName(artifactName) {
        return (this.artifactImageMap && this.artifactImageMap[artifactName]) ? this.artifactImageMap[artifactName] : null;
    }
};

