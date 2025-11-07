/**
 * 游戏主场景
 * 管理整个游戏的运行逻辑
 */
class GameScene extends Phaser.Scene {
    /**
     * 构造函数 - 创建游戏场景
     */
    constructor() {
        super({ key: 'GameScene' });
    }
    
    /**
     * 预加载游戏资源
     */
    preload() {
        // 加载游戏背景图
        this.load.image('game_bg', 'assets/images/backgrounds/game_bg.png');
        
        // 加载默认英雄图片
        this.load.image('hero_default', 'assets/images/heroes/hero_default.png');

        // 批量预加载英雄图片（根据 GameConfig.heroImageMap）
        // 说明：键名与文件名保持一致（无扩展名），避免重复加载
        if (GameConfig.heroImageMap) {
            const keys = new Set(Object.values(GameConfig.heroImageMap));
            keys.forEach((key) => {
                const path = `assets/images/heroes/${key}.png`;
                this.load.image(key, path);
            });
        }

        // 批量预加载怪物图片（根据 GameConfig.monsterImageMap）
        // 说明：键名与文件名保持一致（无扩展名）
        if (GameConfig.monsterImageMap) {
            const mKeys = new Set(Object.values(GameConfig.monsterImageMap));
            mKeys.forEach((key) => {
                const path = `assets/images/monsters/${key}.png`;
                this.load.image(key, path);
            });
        }

        // 批量预加载神器图片（根据 GameConfig.artifactImageMap）
        // 说明：键名与文件名保持一致（无扩展名）
        if (GameConfig.artifactImageMap) {
            const aKeys = new Set(Object.values(GameConfig.artifactImageMap));
            aKeys.forEach((key) => {
                const path = `assets/images/artifacts/${key}.png`;
                this.load.image(key, path);
            });
        }
    }
    
    /**
     * 创建游戏场景
     */
    create() {
        // 游戏状态
        this.gameState = {
            round: 1,
            gold: GameConfig.economy.startGold,
            exp: 0,
            level: 1,
			// 当前可上阵数量上限（随等级解锁，从3开始）
			maxDeployed: 3,
            phase: 'prep', // 'prep' 或 'battle'
            isGameOver: false,
            // 连胜连败记录
            winStreak: 0,   // 连胜场数
            loseStreak: 0,  // 连败场数
            totalWins: 0,   // 总胜场
            totalLoses: 0   // 总败场
        };
        
        // 英雄和怪物数组
        this.battleHeroes = []; // 战斗区的英雄
        this.prepHeroes = []; // 备战区的英雄
        this.monsters = []; // 怪物
        
        // 格子数组
        this.prepCells = [];
        
        // 战斗区域（不再是格子）
        this.battleArea = null;
        
        // 创建场景
        this.createBackground();
        this.createGrids();
        
        // 初始化系统（先商店，后UI，避免UI初始化时访问shopSystem为undefined）
        this.shopSystem = new ShopSystem(this);
        this.uiSystem = new UISystem(this);
        this.dragSystem = new DragSystem(this);
        this.battleSystem = new BattleSystem(this);
        this.mergeSystem = new MergeSystem(this);
        this.artifactSystem = new ArtifactSystem(this);
        this.skillSystem = new SkillSystem(this);
        
        // 初始更新UI
        this.uiSystem.updateUI();
        
        // 显示准备阶段
        this.uiSystem.showPhase('prep');

        // 显示怪物生成位置预览（准备阶段）
        this.showMonsterPreview();

        // 备战期待机动画（英雄与怪物预览）
        this.startPrepIdleAnimations();
    }
    
    /**
     * 创建背景
     */
    createBackground() {
        // 使用背景图片（1920x720px，会自动缩放到1280x720px）
        const bg = this.add.image(GameConfig.width / 2, GameConfig.height / 2, 'game_bg');
        
        // 设置背景图缩放以适应画布
        const scaleX = GameConfig.width / bg.width;
        const scaleY = GameConfig.height / bg.height;
        bg.setScale(Math.max(scaleX, scaleY)); // 使用较大的缩放比例以覆盖整个画布
        
        // 设置深度为最底层
        bg.setDepth(-100);
    }
    
    /**
     * 创建网格系统
     */
    createGrids() {
        // 创建战斗区
        const battleConfig = GameConfig.battleArea;
        // 水平居中，纵向使用原始配置
        const centeredX = (GameConfig.width - battleConfig.width) / 2;
        
        // 创建战斗区背景（透明区域，仅用于交互）
        this.battleArea = this.add.rectangle(
            centeredX + battleConfig.width / 2,
            battleConfig.y + battleConfig.height / 2,
            battleConfig.width,
            battleConfig.height,
            0x000000,
            0 // 完全透明，不遮挡背景图
        );
        this.battleArea.setDepth(-1); // 放在最底层
        // 允许战斗区作为拖拽放置目标
        this.battleArea.setInteractive();
        this.battleArea.input.dropZone = true;
        this.battleArea.isBattleArea = true;
        
        // 战斗区边框（更柔和的颜色，融入背景）
        const framePad = 6;
        this.battleAreaFrame = this.add.rectangle(
            centeredX + battleConfig.width / 2,
            battleConfig.y + battleConfig.height / 2,
            battleConfig.width + framePad * 2,
            battleConfig.height + framePad * 2
        );
        // 使用棕色边框，与石板背景更协调
        this.battleAreaFrame.setStrokeStyle(3, 0x8B7355, 0.7);
        this.battleAreaFrame.setFillStyle(0x000000, 0);
        this.battleAreaFrame.setDepth(-1);
        
        // 保存战斗区边界信息
        this.battleBounds = {
            left: centeredX,
            right: centeredX + battleConfig.width,
            top: battleConfig.y,
            bottom: battleConfig.y + battleConfig.height,
            centerX: centeredX + battleConfig.width / 2,
            centerY: battleConfig.y + battleConfig.height / 2
        };
        
        // 不显示“备战区”标签
        
        // 创建备战区格子
        const prepConfig = GameConfig.prepArea;
        for (let row = 0; row < prepConfig.rows; row++) {
            for (let col = 0; col < prepConfig.cols; col++) {
                const x = prepConfig.startX + col * (prepConfig.cellSize + prepConfig.gap);
                const y = prepConfig.startY + row * (prepConfig.cellSize + prepConfig.gap);
                
                const cell = new GridCell(
                    this,
                    x + prepConfig.cellSize / 2,
                    y + prepConfig.cellSize / 2,
                    prepConfig.cellSize,
                    row,
                    col,
                    'prep'
                );
                
                this.prepCells.push(cell);
            }
        }
    }

    /**
     * 显示怪物生成位置预览（仅准备阶段）
     */
    showMonsterPreview() {
        // 仅在准备阶段显示
        if (this.gameState.phase !== 'prep') return;
        
        // 清理旧预览
        this.clearMonsterPreview();
        this.monsterPreviewMarkers = [];
        // 预览位置数组：用于与战斗阶段生成位置保持一致
        this.monsterPreviewPositions = [];
        const previewPositions = [];
        
        const bounds = this.battleBounds;
        const round = this.gameState.round;
        const pool = (this.battleSystem && typeof this.battleSystem.getMonsterPool === 'function')
            ? this.battleSystem.getMonsterPool()
            : null;
        
        // 若取不到池，则不显示
        if (!pool) return;
        
        // Boss关卡：显示单个Boss贴图
        if (pool.isBoss) {
            const texKey = GameConfig.getMonsterTextureKeyByName ? GameConfig.getMonsterTextureKeyByName(pool.data.name) : null;
            if (texKey && this.textures && this.textures.exists(texKey)) {
                const areaWidth = bounds.right - bounds.left;
                const areaHeight = bounds.bottom - bounds.top;
                const x = bounds.left + areaWidth * 0.7;
                const y = bounds.top + areaHeight * 0.5;
                const img = this.add.image(x, y, texKey);
                img.setOrigin(0.5);
                img.setDisplaySize(60, 60);
                img.setDepth(10);
                this.monsterPreviewMarkers.push(img);
                // 保存Boss预览位置
                this.monsterPreviewPositions.push({ x, y });
                // 预览标记加入待机动画
                if (typeof this.startPrepIdleForMarker === 'function') {
                    this.startPrepIdleForMarker(img);
                }
            }
            return;
        }
        
        // 普通关卡：随机数量与随机种类，位置与战斗时逻辑一致（全区域均匀采样 + 最小间距）
        let countRange;
        if (round <= 5) countRange = GameConfig.stageMonsterCount['1-5'];
        else if (round <= 10) countRange = GameConfig.stageMonsterCount['6-10'];
        else if (round <= 15) countRange = GameConfig.stageMonsterCount['11-15'];
        else if (round <= 20) countRange = GameConfig.stageMonsterCount['16-20'];
        else if (round <= 25) countRange = GameConfig.stageMonsterCount['21-25'];
        else countRange = GameConfig.stageMonsterCount['26-30'];
        const count = Phaser.Math.Between(countRange.min, countRange.max);
        const minDist = (GameConfig.crowd && GameConfig.crowd.separationRadius ? GameConfig.crowd.separationRadius * 3 : 84);
        
        for (let i = 0; i < count; i++) {
            const pos = this.getUniformNonOverlapPreviewPos(bounds, minDist, 24, previewPositions);
            const x = pos.x;
            const y = pos.y;
            const dataArr = pool.data || [];
            const m = dataArr.length > 0 ? Phaser.Utils.Array.GetRandom(dataArr) : null;
            const texKey = (m && GameConfig.getMonsterTextureKeyByName) ? GameConfig.getMonsterTextureKeyByName(m.name) : null;
            if (texKey && this.textures && this.textures.exists(texKey)) {
                const img = this.add.image(x, y, texKey);
                img.setOrigin(0.5);
                img.setDisplaySize(60, 60);
                img.setDepth(10);
                this.monsterPreviewMarkers.push(img);
                previewPositions.push({ x, y });
                // 累计保存普通关预览位置
                this.monsterPreviewPositions.push({ x, y });
                // 预览标记加入待机动画
                if (typeof this.startPrepIdleForMarker === 'function') {
                    this.startPrepIdleForMarker(img);
                }
            }
        }
        // 兼容：将局部数组赋值给场景属性，便于调试
        this.monsterPreviewPositions = previewPositions.slice();
    }

    /**
     * 计算预览用的怪物出生点（均匀采样 + 最小间距）
     * 与战斗阶段的出生逻辑保持一致，避免预览与实际不符
     * @param {Object} bounds - 战斗区域边界，包含 left/right/top/bottom
     * @param {number} minDistance - 与其它标记/怪物的最小间距（像素）
     * @param {number} maxAttempts - 最大随机尝试次数
     * @param {Array<{x:number,y:number}>} extraPoints - 预览中已选点集合，用于相互分离
     * @returns {{x:number, y:number}} 可用的出生坐标
     */
    getUniformNonOverlapPreviewPos(bounds, minDistance = 84, maxAttempts = 20, extraPoints = []) {
        const margin = 30; // 与边界的安全间距
        const areaLeft = bounds.left + margin;
        const areaRight = bounds.right - margin;
        const areaTop = bounds.top + margin;
        const areaBottom = bounds.bottom - margin;
        const minDist2 = minDistance * minDistance;

        let best = null;
        let bestScore = -Infinity;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const x = areaLeft + Math.random() * (areaRight - areaLeft);
            const y = areaTop + Math.random() * (areaBottom - areaTop);

            // 与当前场上怪物保持最小间距（若存在）
            let ok = true;
            let nearest2 = Infinity;
            if (Array.isArray(this.monsters)) {
                for (const m of this.monsters) {
                    if (!m || !m.isAlive || !m.container) continue;
                    const dx = x - m.container.x;
                    const dy = y - m.container.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < minDist2) { ok = false; break; }
                    if (d2 < nearest2) nearest2 = d2;
                }
            }

            // 与已选预览点保持最小间距
            if (ok && Array.isArray(extraPoints)) {
                for (const p of extraPoints) {
                    const dx = x - p.x;
                    const dy = y - p.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < minDist2) { ok = false; break; }
                    if (d2 < nearest2) nearest2 = d2;
                }
            }

            const score = ok ? (nearest2 === Infinity ? 1e9 : nearest2) : -1;
            if (score > bestScore) {
                bestScore = score;
                best = { x, y };
                if (ok) break;
            }
        }

        if (best) {
            return {
                x: Phaser.Math.Clamp(best.x, bounds.left + margin, bounds.right - margin),
                y: Phaser.Math.Clamp(best.y, bounds.top + margin, bounds.bottom - margin)
            };
        }

        // 兜底：战斗区中心
        const areaWidth = bounds.right - bounds.left;
        const areaHeight = bounds.bottom - bounds.top;
        return {
            x: bounds.left + areaWidth * 0.5,
            y: bounds.top + areaHeight * 0.5
        };
    }
    
    /**
     * 清除怪物生成位置预览
     */
    clearMonsterPreview() {
        if (!this.monsterPreviewMarkers) return;
        // 停止预览标记动画并还原缩放
        if (this._prepPreviewTargets && this.tweens) {
            this._prepPreviewTargets.forEach(target => {
                this.tweens.killTweensOf(target);
                if (typeof target._prepBaseScaleX === 'number' && typeof target._prepBaseScaleY === 'number') {
                    target.setScale(target._prepBaseScaleX, target._prepBaseScaleY);
                } else {
                    target.setScale(1);
                }
            });
            this._prepPreviewTargets.clear();
        }
        this.monsterPreviewMarkers.forEach(m => m.destroy && m.destroy());
        this.monsterPreviewMarkers = [];
    }
    
    
    
    /**
     * 更新循环
     * @param {number} time - 当前时间
     * @param {number} delta - 时间增量
     */
    update(time, delta) {
        // 如果在战斗阶段，更新战斗系统和技能系统
        if (this.gameState.phase === 'battle') {
            this.battleSystem.update(time, delta);
            this.skillSystem.update(time);
        }

        // 按 y 值排序渲染层级，避免视觉重叠遮挡不自然
        if (GameConfig.rendering && GameConfig.rendering.depthSortByY) {
            this.updateDepthSort();
        }
    }

    /**
     * 按 y 值更新单位容器的渲染深度（下方单位显示在上）
     */
    updateDepthSort() {
        const heroes = [...this.prepHeroes, ...this.battleHeroes];
        const uniqueHeroes = Array.from(new Set(heroes));
        uniqueHeroes.forEach(h => {
            if (h && h.container) {
                h.container.setDepth(Math.floor(h.container.y));
            }
        });
        this.monsters.forEach(m => {
            if (m && m.container) {
                m.container.setDepth(Math.floor(m.container.y));
            }
        });
    }
    
    /**
     * 开始新回合
     * 说明：保留战斗结束时的实际站位。位于战斗区的英雄继续留在战斗区，
     * 位于备战格子的英雄留在备战区，仅重置战斗态并结算收入。
     */
    startNewRound() {
        // 终局保护：到达或超过第30关后不再进入新回合，直接判定胜利
        if (this.gameState.round >= 30 && !this.gameState.isGameOver) {
            this.gameOver(true);
            return;
        }
        this.gameState.round++;
        this.gameState.phase = 'prep';
        
        // 计算回合收入（基础收入 + 利息 + 连胜/连败奖励）
        const income = this.calculateRoundIncome();
        this.gameState.gold += income.total;
        
        // 重置所有存活英雄的战斗状态但保留血量（不改变他们当前所在区域）
        const allHeroes = [...this.prepHeroes, ...this.battleHeroes];
        const uniq = Array.from(new Set(allHeroes));
        uniq.forEach(hero => { if (hero && hero.isAlive) hero.resetKeepHp(); });
        
        // 刷新商店
        this.shopSystem.refreshShop();
        
        // 启用UI
        this.shopSystem.enable();
        this.uiSystem.enableBattleButton();
        this.uiSystem.updateUI();
        this.uiSystem.showPhase('prep');

        // 新回合的怪物位置预览
        this.showMonsterPreview();

        // 备战期待机动画（英雄与怪物预览）
        this.startPrepIdleAnimations();
    }
    
    /**
     * 计算回合收入
     * @returns {Object} 收入详情 {base, interest, streak, total}
     */
    calculateRoundIncome() {
        const eco = GameConfig.economy;
        const state = this.gameState;
        
        // 基础收入
        const baseIncome = eco.roundIncome;
        
        // 利息计算：每10金获得1金利息，上限5金
        const interest = Math.min(
            Math.floor(state.gold / eco.interestRate),
            eco.maxInterest
        );
        
        // 连胜/连败奖励
        let streakBonus = 0;
        const activeStreak = Math.max(state.winStreak, state.loseStreak);
        if (activeStreak >= eco.streakBonusStart) {
            streakBonus = Math.min(
                (activeStreak - eco.streakBonusStart + 1) * eco.streakBonusPerRound,
                eco.maxStreakBonus
            );
        }
        
        const total = baseIncome + interest + streakBonus;
        
        // 显示收入详情
        this.showIncomeDetails({ baseIncome, interest, streakBonus, total });
        
        return { base: baseIncome, interest, streak: streakBonus, total };
    }
    
    /**
     * 显示收入详情
     * @param {Object} income - 收入详情
     */
    showIncomeDetails(income) {
        const { baseIncome, interest, streakBonus, total } = income;
        
        let message = `💰 回合收入: ${total}金\n`;
        message += `  基础: ${baseIncome}金\n`;
        if (interest > 0) {
            message += `  利息: ${interest}金\n`;
        }
        if (streakBonus > 0) {
            const streakType = this.gameState.winStreak > 0 ? '连胜' : '连败';
            const streakCount = Math.max(this.gameState.winStreak, this.gameState.loseStreak);
            message += `  ${streakType}奖励(${streakCount}连): ${streakBonus}金\n`;
        }
        
        const text = this.add.text(640, 200, message, {
            fontSize: '18px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'left'
        });
        text.setOrigin(0.5);
        
        this.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 2000,
            onComplete: () => text.destroy()
        });
    }
    
    /**
     * 游戏结束
     * @param {boolean} win - 是否胜利
     */
    gameOver(win) {
        this.gameState.isGameOver = true;
        
        const message = win ? '🎉 胜利！' : '💀 失败...';
        const color = win ? '#2ecc71' : '#e74c3c';
        
        // 显示游戏结束文字
        const gameOverText = this.add.text(640, 360, message, {
            fontSize: '64px',
            fill: color,
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 8
        });
        gameOverText.setOrigin(0.5);
        gameOverText.setAlpha(0);
        
        this.tweens.add({
            targets: gameOverText,
            alpha: 1,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 1000,
            ease: 'Bounce.easeOut'
        });
        
        // 显示重新开始按钮
        this.time.delayedCall(2000, () => {
            this.createRestartButton();
        });
    }
    
    /**
     * 创建重新开始按钮
     */
    createRestartButton() {
        const button = this.add.rectangle(640, 450, 200, 60, 0x3498db);
        button.setStrokeStyle(3, 0xffffff);
        button.setInteractive({ useHandCursor: true });
        
        const buttonText = this.add.text(640, 450, '🔄 重新开始', {
            fontSize: '24px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        });
        buttonText.setOrigin(0.5);
        
        button.on('pointerdown', () => {
            this.scene.restart();
        });
        
        button.on('pointerover', () => {
            button.setFillStyle(0x2980b9);
        });
        
        button.on('pointerout', () => {
            button.setFillStyle(0x3498db);
        });
    }
}

/**
 * 开启备战期待机动画（英雄与怪物预览）
 * 说明：对当前场上所有英雄容器与预览标记添加轻微脉冲缩放（上下变大变小）。
 */
GameScene.prototype.startPrepIdleAnimations = function () {
    if (this.gameState.phase !== 'prep') return;
    if (!this._prepHeroTargets) this._prepHeroTargets = new Set();
    if (!this._prepPreviewTargets) this._prepPreviewTargets = new Set();

    // 英雄（仅战斗区中的单位在准备阶段做待机动画；备战区不需要呼吸效果）
    const allHeroes = Array.from(new Set([...(this.battleHeroes || [])]));
    allHeroes.forEach(h => this.startPrepIdleForHero && this.startPrepIdleForHero(h));

    // 已创建的怪物预览标记
    (this.monsterPreviewMarkers || []).forEach(img => this.startPrepIdleForMarker && this.startPrepIdleForMarker(img));
};

/**
 * 为单个英雄开启备战期待机动画
 * @param {Hero} hero - 英雄实例
 */
GameScene.prototype.startPrepIdleForHero = function (hero) {
    if (!hero || !hero.container || this.gameState.phase !== 'prep') return;
    if (!this._prepHeroTargets) this._prepHeroTargets = new Set();
    // 若为备战区英雄，则跳过呼吸动画
    if (Array.isArray(this.prepHeroes) && this.prepHeroes.includes(hero)) return;
    const target = hero.container;
    if (this._prepHeroTargets.has(target)) return; // 避免重复添加

    // 记录基础缩放，围绕基础缩放做脉冲
    target._prepBaseScaleX = target.scaleX;
    target._prepBaseScaleY = target.scaleY;
    const toScaleX = target._prepBaseScaleX * 1.06;
    const toScaleY = target._prepBaseScaleY * 1.06;
    const delay = Phaser.Math.Between(0, 200);
    this.tweens.add({
        targets: target,
        scaleX: toScaleX,
        scaleY: toScaleY,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay
    });
    this._prepHeroTargets.add(target);
};

/**
 * 为单个怪物预览标记开启备战期待机动画
 * @param {Phaser.GameObjects.Image} img - 预览图像
 */
GameScene.prototype.startPrepIdleForMarker = function (img) {
    if (!img || this.gameState.phase !== 'prep') return;
    if (!this._prepPreviewTargets) this._prepPreviewTargets = new Set();
    if (this._prepPreviewTargets.has(img)) return;
    img._prepBaseScaleX = img.scaleX;
    img._prepBaseScaleY = img.scaleY;
    const toScaleX = img._prepBaseScaleX * 1.06;
    const toScaleY = img._prepBaseScaleY * 1.06;
    const delay = Phaser.Math.Between(0, 200);
    this.tweens.add({
        targets: img,
        scaleX: toScaleX,
        scaleY: toScaleY,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay
    });
    this._prepPreviewTargets.add(img);
};

/**
 * 停止备战期待机动画并还原缩放
 */
GameScene.prototype.stopPrepIdleAnimations = function () {
    if (this.tweens) {
        if (this._prepHeroTargets) {
            this._prepHeroTargets.forEach(target => {
                this.tweens.killTweensOf(target);
                if (typeof target._prepBaseScaleX === 'number' && typeof target._prepBaseScaleY === 'number') {
                    target.setScale(target._prepBaseScaleX, target._prepBaseScaleY);
                }
            });
            this._prepHeroTargets.clear();
        }
        if (this._prepPreviewTargets) {
            this._prepPreviewTargets.forEach(img => {
                this.tweens.killTweensOf(img);
                if (typeof img._prepBaseScaleX === 'number' && typeof img._prepBaseScaleY === 'number') {
                    img.setScale(img._prepBaseScaleX, img._prepBaseScaleY);
                }
            });
            this._prepPreviewTargets.clear();
        }
    }
};

