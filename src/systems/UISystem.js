/**
 * UI系统
 * 管理游戏界面的显示，包括金币、经验、关卡等信息
 */
class UISystem {
    /**
     * 构造函数 - 创建UI系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.init();
    }
    
    /**
     * 购买经验按钮回调
     */
    onBuyExp() {
        const cost = GameConfig.economy.buyExpCost;
        const value = GameConfig.economy.buyExpValue;
        const state = this.scene.gameState;
        // 满级保护：已达上限则不再消耗金币购买经验
        const maxLevel = GameConfig.economy.expPerLevel.length;
        if (state.level >= maxLevel) {
            this.scene.shopSystem.showMessage('已满级！', 0xffd700);
            return;
        }
        if (state.gold < cost) {
            this.scene.shopSystem.showMessage('金币不足！', 0xff0000);
            return;
        }
        state.gold -= cost;
        state.exp += value;
        this.updateUI();
        this.scene.shopSystem.showMessage(`经验 +${value}`, 0x3498db);
    }

    /**
     * 初始化UI
     */
    init() {
        this.createTopBar();
        this.createPhaseIndicator();
        this.createBattleButton();
    }
    
    /**
     * 创建顶部信息栏
     */
    createTopBar() {
        // 统一的UI主题色（提升对比度）
        const theme = {
            cardBg: 0x1e293b,          // 深色卡片背景（Slate-800）
            cardBorder: 0x475569,      // 边框（Slate-600）
            label: '#ffffff',          // 更亮的标签文字（近纯白）
            text: '#e2e8f0',           // 主要文字（Slate-200）
            gold: '#ffd700',           // 金币高亮
            green: '#22c55e',          // 绿色高亮
            blue: 0x38bdf8,            // 蓝色高亮（按钮/经验条）
            barBg: 0x0f172a            // 经验条背景
        };
        // 将顶部信息条移动到英雄池区域左侧的信息面板中
        const shop = GameConfig.shop;
        const panelX = 240;
        const panelY = shop.startY + shop.cardHeight / 2;
        const panelW = 240;
        const panelH = shop.cardHeight + 40;
        const left = panelX - panelW / 2 + 15;
        const top = panelY - panelH / 2 + 15;

        const uiDepth = 100;
        
        // 创建容器来管理所有UI元素
        this.infoContainer = this.scene.add.container(0, 0);
        this.infoContainer.setDepth(uiDepth);

        // 第一行：关卡数（左） + 战斗区人数（右）
        const boxW = 106;
        const boxH = 50;
        const gapX = 8;
        const gapY = 8;

        // 关卡卡片（圆角）
        const roundGraphics = this.scene.add.graphics();
        roundGraphics.fillStyle(theme.cardBg, 1);
        roundGraphics.fillRoundedRect(left, top, boxW, boxH, 8);
        roundGraphics.lineStyle(2, theme.cardBorder, 1);
        roundGraphics.strokeRoundedRect(left, top, boxW, boxH, 8);
        this.roundLabel = this.scene.add.text(left + 10, top + boxH / 2, '关卡:', { fontSize: '13px', fill: theme.label, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 2 });
        this.roundLabel.setShadow(0, 2, '#000000', 4, true, true);
        this.roundLabel.setOrigin(0, 0.5);
        this.roundText = this.scene.add.text(left + boxW - 10, top + boxH / 2, '1', { fontSize: '24px', fill: theme.gold, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 });
        this.roundText.setShadow(0, 2, '#000000', 4, true, true);
        this.roundText.setOrigin(1, 0.5);
        this.infoContainer.add([roundGraphics, this.roundLabel, this.roundText]);

        // 战斗区人数卡片（圆角）
        const rightBoxX = left + boxW + gapX;
        const battleGraphics = this.scene.add.graphics();
        battleGraphics.fillStyle(theme.cardBg, 1);
        battleGraphics.fillRoundedRect(rightBoxX, top, boxW, boxH, 8);
        battleGraphics.lineStyle(2, theme.cardBorder, 1);
        battleGraphics.strokeRoundedRect(rightBoxX, top, boxW, boxH, 8);
        this.battleCountLabel = this.scene.add.text(rightBoxX + 10, top + boxH / 2, '上阵数:', { fontSize: '13px', fill: theme.label, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 2 });
        this.battleCountLabel.setShadow(0, 2, '#000000', 4, true, true);
        this.battleCountLabel.setOrigin(0, 0.5);
        this.battleCountText = this.scene.add.text(rightBoxX + boxW - 10, top + boxH / 2, '0/3', { fontSize: '20px', fill: theme.green, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 });
        this.battleCountText.setShadow(0, 2, '#000000', 4, true, true);
        this.battleCountText.setOrigin(1, 0.5);
        this.infoContainer.add([battleGraphics, this.battleCountLabel, this.battleCountText]);

        // 第二行：等级+经验条（左） + 金币（右）
        const row2Y = top + boxH + gapY;
        
        // 等级卡片
        const levelGraphics = this.scene.add.graphics();
        levelGraphics.fillStyle(theme.cardBg, 1);
        levelGraphics.fillRoundedRect(left, row2Y, boxW, boxH, 8);
        levelGraphics.lineStyle(2, theme.cardBorder, 1);
        levelGraphics.strokeRoundedRect(left, row2Y, boxW, boxH, 8);
        this.levelLabel = this.scene.add.text(left + 10, row2Y + 10, '等级:', { fontSize: '13px', fill: theme.label, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 2 });
        this.levelLabel.setShadow(0, 2, '#000000', 4, true, true);
        this.levelLabel.setOrigin(0, 0);
        this.levelText = this.scene.add.text(left + 50, row2Y + 8, '1', { fontSize: '16px', fill: '#38bdf8', fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 });
        this.levelText.setShadow(0, 2, '#000000', 4, true, true);
        this.levelText.setOrigin(0, 0);
        this.expText = this.scene.add.text(left + 70, row2Y + 10, '0/2', { fontSize: '11px', fill: theme.label, fontFamily: 'Microsoft YaHei' });
        this.expText.setOrigin(0, 0);
        // 经验条
        this.expBarBg = this.scene.add.rectangle(left + 10, row2Y + 36, boxW - 20, 6, theme.barBg);
        this.expBarBg.setOrigin(0, 0.5);
        this.expBar = this.scene.add.rectangle(left + 10, row2Y + 36, 0, 6, theme.blue);
        this.expBar.setOrigin(0, 0.5);
        this.infoContainer.add([levelGraphics, this.levelLabel, this.levelText, this.expText, this.expBarBg, this.expBar]);

        // 金币卡片
        const goldGraphics = this.scene.add.graphics();
        goldGraphics.fillStyle(theme.cardBg, 1);
        goldGraphics.fillRoundedRect(rightBoxX, row2Y, boxW, boxH, 8);
        goldGraphics.lineStyle(2, theme.cardBorder, 1);
        goldGraphics.strokeRoundedRect(rightBoxX, row2Y, boxW, boxH, 8);
        this.goldIcon = this.scene.add.text(rightBoxX + 10, row2Y + boxH / 2, '💰', { fontSize: '20px' });
        this.goldIcon.setOrigin(0, 0.5);
        this.goldText = this.scene.add.text(rightBoxX + boxW - 10, row2Y + boxH / 2, '15', { fontSize: '24px', fill: theme.gold, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 });
        this.goldText.setShadow(0, 2, '#000000', 4, true, true);
        this.goldText.setOrigin(1, 0.5);
        this.infoContainer.add([goldGraphics, this.goldIcon, this.goldText]);

        // 第三行：购买经验 与 刷新
        const row3Y = row2Y + boxH + gapY;
        
        // 购买经验按钮
        const buyExpGraphics = this.scene.add.graphics();
        buyExpGraphics.fillStyle(theme.cardBg, 1);
        buyExpGraphics.fillRoundedRect(left, row3Y, boxW, boxH, 8);
        buyExpGraphics.lineStyle(2, theme.cardBorder, 1);
        buyExpGraphics.strokeRoundedRect(left, row3Y, boxW, boxH, 8);
        this.buyExpBtn = this.scene.add.rectangle(left + boxW / 2, row3Y + boxH / 2, boxW, boxH, 0x34495e, 0);
        this.buyExpBtn.setInteractive({ useHandCursor: true });
        const expCost = GameConfig.economy.buyExpCost;
        const expVal = GameConfig.economy.buyExpValue;
        this.buyExpText = this.scene.add.text(left + boxW / 2, row3Y + 12, '购买经验', { fontSize: '14px', fill: theme.text, fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 });
        this.buyExpText.setOrigin(0.5, 0);
        this.buyExpSub = this.scene.add.text(left + boxW / 2, row3Y + 36, `+${expVal} (${expCost}💰)`, { fontSize: '11px', fill: theme.gold, fontFamily: 'Microsoft YaHei' });
        this.buyExpSub.setOrigin(0.5, 0);

        // 动态高度与垂直居中：根据两行文本计算卡片高度并重绘背景与交互区域
        const lineGap = 3;     // 行间距（缩小一点，让整体更紧凑）
        const paddingY = 6;    // 顶/底留白（加大，让边缘不显得拥挤）
        const mainH = this.buyExpText.height;
        const subH = this.buyExpSub.height;
        const contentH = mainH + lineGap + subH;
        const dynH = Math.ceil(contentH + paddingY * 2);

        buyExpGraphics.clear();
        buyExpGraphics.fillStyle(theme.cardBg, 1);
        buyExpGraphics.fillRoundedRect(left, row3Y, boxW, dynH, 8);
        buyExpGraphics.lineStyle(2, theme.cardBorder, 1);
        buyExpGraphics.strokeRoundedRect(left, row3Y, boxW, dynH, 8);

        this.buyExpBtn.setSize(boxW, dynH);
        this.buyExpBtn.setPosition(left + boxW / 2, row3Y + dynH / 2);

        const contentTop = row3Y + paddingY;
        this.buyExpText.setY(contentTop);
        this.buyExpSub.setY(contentTop + mainH + lineGap);
        this.buyExpBtn.on('pointerdown', () => this.onBuyExp());
        this.infoContainer.add([buyExpGraphics, this.buyExpBtn, this.buyExpText, this.buyExpSub]);

        // 刷新按钮
        const refreshGraphics = this.scene.add.graphics();
        refreshGraphics.fillStyle(theme.blue, 1);
        refreshGraphics.fillRoundedRect(rightBoxX, row3Y, boxW, boxH, 8);
        refreshGraphics.lineStyle(2, 0x1d4ed8, 1);
        refreshGraphics.strokeRoundedRect(rightBoxX, row3Y, boxW, boxH, 8);
        this.refreshBtn = this.scene.add.rectangle(rightBoxX + boxW / 2, row3Y + boxH / 2, boxW, boxH, theme.blue, 0);
        this.refreshBtn.setInteractive({ useHandCursor: true });
        this.refreshBtnText = this.scene.add.text(rightBoxX + boxW / 2, row3Y + boxH / 2, `刷新 (${this.scene.shopSystem.config.refreshCost}💰)`, { fontSize: '14px', fill: '#0b1020', fontFamily: 'Microsoft YaHei', fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 2 });
        this.refreshBtnText.setOrigin(0.5);
        // 悬停动画（微缩放）
        this.buyExpBtn.on('pointerover', () => {
            this.scene.tweens.add({ targets: [this.buyExpText, this.buyExpSub], scaleX: 1.06, scaleY: 1.06, duration: 120 });
        });
        this.buyExpBtn.on('pointerout', () => {
            this.scene.tweens.add({ targets: [this.buyExpText, this.buyExpSub], scaleX: 1, scaleY: 1, duration: 120 });
        });
        this.refreshBtn.on('pointerover', () => {
            this.scene.tweens.add({ targets: [this.refreshBtnText], scaleX: 1.06, scaleY: 1.06, duration: 120 });
        });
        this.refreshBtn.on('pointerout', () => {
            this.scene.tweens.add({ targets: [this.refreshBtnText], scaleX: 1, scaleY: 1, duration: 120 });
        });
        // 点击弹跳反馈后再执行逻辑
        this.buyExpBtn.on('pointerdown', () => {
            this.animateButton([this.buyExpText, this.buyExpSub]);
            this.onBuyExp();
        });
        this.refreshBtn.on('pointerdown', () => {
            this.animateButton([this.refreshBtnText]);
            this.scene.shopSystem.onRefreshClick();
        });
        this.infoContainer.add([refreshGraphics, this.refreshBtn, this.refreshBtnText]);
        
        // 赋给 ShopSystem 用于禁用/启用
        this.scene.shopSystem.refreshBtn = this.refreshBtn;
        this.scene.shopSystem.refreshBtnText = this.refreshBtnText;
        
        // 连胜连败显示（在面板下方）
        const streakY = panelY + panelH / 2 + 20;
        this.streakText = this.scene.add.text(panelX, streakY, '', {
            fontSize: '16px',
            fill: '#2ecc71',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.streakText.setOrigin(0.5);
        this.streakText.setDepth(uiDepth);
        this.streakText.setVisible(false);

        // 顶部信息面板入场动画
        this.applyInfoPanelIntroAnimation();
    }
    
    /**
     * 创建阶段指示器
     */
    createPhaseIndicator() {
        this.phaseText = this.scene.add.text(640, 80, '', {
            fontSize: '32px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        });
        this.phaseText.setOrigin(0.5);
        this.phaseText.setVisible(false);
    }
    
    /**
     * 创建开战按钮
     */
    createBattleButton() {
        // 根据备战区动态计算开战按钮位置：放在备战区右侧居中
        const prep = GameConfig.prepArea;
        const rowEndX = prep.startX + prep.cols * (prep.cellSize + prep.gap) - prep.gap;
        const buttonX = rowEndX + 80;
        const buttonY = prep.startY + Math.floor(prep.cellSize / 2);
        
        // 按钮背景
        this.battleBtn = this.scene.add.rectangle(
            buttonX,
            buttonY,
            100,
            50,
            0x27ae60
        );
        this.battleBtn.setStrokeStyle(3, 0xffffff);
        this.battleBtn.setInteractive({ useHandCursor: true });
        
        // 按钮文字
        this.battleBtnText = this.scene.add.text(
            buttonX,
            buttonY,
            '开战',
            {
                fontSize: '20px',
                fill: '#ffffff',
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }
        );
        this.battleBtnText.setOrigin(0.5);
        
        // 点击事件
        this.battleBtn.on('pointerdown', () => {
            if (this.scene.gameState.phase === 'prep') {
                this.scene.battleSystem.startBattle();
            }
        });
        
        // 悬停效果
        this.battleBtn.on('pointerover', () => {
            this.battleBtn.setFillStyle(0x229954);
            this.scene.tweens.add({
                targets: [this.battleBtn, this.battleBtnText],
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 150
            });
        });
        
        this.battleBtn.on('pointerout', () => {
            this.battleBtn.setFillStyle(0x27ae60);
            this.scene.tweens.add({
                targets: [this.battleBtn, this.battleBtnText],
                scaleX: 1,
                scaleY: 1,
                duration: 150
            });
        });
        
        // 添加脉冲动画
        this.scene.tweens.add({
            targets: [this.battleBtn, this.battleBtnText],
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1
        });
    }
    
    /**
     * 更新UI显示
     */
    updateUI() {
        const state = this.scene.gameState;
        
        // 更新关卡
        this.roundText.setText(state.round.toString());
        
        // 更新金币
        this.goldText.setText(state.gold.toString());
        
        // 等级/经验处理：支持多段升级并裁剪经验条比例，满级不再积累
        const expTable = GameConfig.economy.expPerLevel;
        const maxLevel = expTable.length; // 可达的最高等级

        // 连续升级（处理一次获得大量经验的情况）
        while (state.level < maxLevel) {
            const need = expTable[state.level];
            if (typeof need !== 'number') break;
            if (state.exp < need) break;
            state.exp -= need;
            state.level++;
            // 升级时解锁上阵+1（不超过战斗区硬上限）
            const hardCap = GameConfig.battleArea.maxHeroes;
            if (typeof state.maxDeployed === 'number') {
                if (state.maxDeployed < hardCap) {
                    state.maxDeployed++;
                    this.scene.shopSystem.showMessage(`上阵上限 +1（${state.maxDeployed}）`, 0x2ecc71);
                }
            } else {
                state.maxDeployed = 3; // 兼容旧存档
            }
            this.showLevelUp();
        }

        // 满级显示与经验裁剪
        if (state.level >= maxLevel) {
            state.level = maxLevel; // 锁定最高等级
            state.exp = 0;          // 不再累计经验
            this.levelText.setText(state.level.toString());
            this.expBar.width = 84; // 满条
            this.expText.setText('满级');
        } else {
            const maxExp = expTable[state.level] || 1;
            const expPercent = Math.min(1, Math.max(0, state.exp / maxExp));
            this.levelText.setText(state.level.toString());
            this.expBar.width = 84 * expPercent;
            this.expText.setText(`${Math.min(state.exp, maxExp)}/${maxExp}`);
        }
        
		// 更新战斗区人数：以“场上的英雄数”为准（无论所属数组），避免战后显示为0
		const b = this.scene.battleBounds;
		const allHeroes = [...this.scene.prepHeroes, ...this.scene.battleHeroes];
		const seen = new Set();
		const onFieldCount = allHeroes.filter(h => {
			if (!h || !h.isAlive || !h.container) return false;
			// 去重（理论上不会重复，但稳妥处理）
			if (seen.has(h)) return false; seen.add(h);
			const x = h.container.x, y = h.container.y;
			return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
		}).length;
		const maxBattle = typeof state.maxDeployed === 'number' ? state.maxDeployed : GameConfig.battleArea.maxHeroes;
		this.battleCountText.setText(`${onFieldCount}/${maxBattle}`);
        
        // 备战区人数不在面板展示，故无需更新
        
        // 更新连胜连败显示
        if (this.streakText) {
            let streakMessage = '';
            if (state.winStreak >= 2) {
                streakMessage = `🔥${state.winStreak}连胜`;
                this.streakText.setColor('#2ecc71');
            } else if (state.loseStreak >= 2) {
                streakMessage = `💀${state.loseStreak}连败`;
                this.streakText.setColor('#e74c3c');
            } else {
                streakMessage = '';
            }
            this.streakText.setText(streakMessage);
            this.streakText.setVisible(streakMessage !== '');
        }
    }
    
    /**
     * 显示阶段文字
     * @param {string} phase - 阶段名称
     */
    showPhase(phase) {
        const phaseNames = {
            'prep': '⏰ 准备阶段',
            'battle': '⚔️ 战斗阶段'
        };
        
        this.phaseText.setText(phaseNames[phase] || phase);
        this.phaseText.setVisible(true);
        this.phaseText.setAlpha(0);
        this.phaseText.setScale(0.5);
        
        // 淡入动画
        this.scene.tweens.add({
            targets: this.phaseText,
            alpha: 1,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                // 保持显示一会儿后淡出
                this.scene.time.delayedCall(2000, () => {
                    this.scene.tweens.add({
                        targets: this.phaseText,
                        alpha: 0,
                        duration: 500,
                        onComplete: () => {
                            this.phaseText.setVisible(false);
                        }
                    });
                });
            }
        });
    }
    
    /**
     * 显示升级特效
     */
    showLevelUp() {
        const text = this.scene.add.text(640, 360, '⭐ 升级了！ ⭐', {
            fontSize: '48px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6
        });
        text.setOrigin(0.5);
        text.setAlpha(0);
        
        this.scene.tweens.add({
            targets: text,
            alpha: 1,
            scaleX: 1.5,
            scaleY: 1.5,
            y: text.y - 50,
            duration: 800,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.scene.time.delayedCall(1500, () => {
                    this.scene.tweens.add({
                        targets: text,
                        alpha: 0,
                        scaleY: 0,
                        duration: 500,
                        onComplete: () => text.destroy()
                    });
                });
            }
        });
    }
    
    /**
     * 禁用开战按钮
     */
    disableBattleButton() {
        this.battleBtn.disableInteractive();
        this.battleBtn.setFillStyle(0x7f8c8d);
        this.scene.tweens.killTweensOf([this.battleBtn, this.battleBtnText]);
    }
    
    /**
     * 启用开战按钮
     */
    enableBattleButton() {
        this.battleBtn.setInteractive({ useHandCursor: true });
        this.battleBtn.setFillStyle(0x27ae60);
        
        // 重新添加脉冲动画
        this.scene.tweens.add({
            targets: [this.battleBtn, this.battleBtnText],
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * 按钮点击弹跳反馈动画
     * @param {Phaser.GameObjects.GameObject[]} targets - 需要做反馈的目标（文本等）
     */
    animateButton(targets) {
        this.scene.tweens.add({ targets, scaleX: 0.94, scaleY: 0.94, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
    }

    /**
     * 信息面板入场动画（淡入 + 轻微上移）
     */
    applyInfoPanelIntroAnimation() {
        const startY = this.infoContainer.y;
        this.infoContainer.setAlpha(0);
        this.infoContainer.y = startY - 12;
        this.scene.tweens.add({
            targets: this.infoContainer,
            alpha: 1,
            y: startY,
            duration: 320,
            ease: 'Quad.easeOut'
        });
    }
}

