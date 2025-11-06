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
        // 将顶部信息条移动到英雄池区域左侧的信息面板中
        const shop = GameConfig.shop;
        const panelX = 140;
        const panelY = shop.startY + shop.cardHeight / 2;
        const panelW = 240;
        const panelH = shop.cardHeight + 40;
        const left = panelX - panelW / 2 + 12;
        const top = panelY - panelH / 2 + 12;

        // 信息面板背景
        this.infoPanelBg = this.scene.add.rectangle(
            panelX,
            panelY,
            panelW,
            panelH,
            GameConfig.colors.shopBg,
            0.95
        );
        this.infoPanelBg.setStrokeStyle(2, GameConfig.colors.border);
        const uiDepth = 100;
        this.infoPanelBg.setDepth(uiDepth);

        // 第一行：关卡数（左） + 战斗区人数（右）
        const boxW = 100;
        const boxH = 40;
        const gapX = 12;
        const gapY = 12;

        // 关卡
        this.roundBox = this.scene.add.rectangle(left + boxW / 2, top + boxH / 2, boxW, boxH, 0x2c3e50, 1);
        this.roundBox.setStrokeStyle(2, GameConfig.colors.border);
        this.roundLabel = this.scene.add.text(left + 8, this.roundBox.y, '关卡:', { fontSize: '14px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.roundLabel.setOrigin(0, 0.5);
        this.roundText = this.scene.add.text(this.roundBox.x + 28, this.roundBox.y, '1', { fontSize: '20px', fill: '#ffd700', fontFamily: 'Microsoft YaHei', fontStyle: 'bold' });
        this.roundText.setOrigin(0, 0.5);
        this.roundBox.setDepth(uiDepth); this.roundLabel.setDepth(uiDepth); this.roundText.setDepth(uiDepth);

        // 战斗区人数
        const rightBoxX = left + boxW + gapX + boxW / 2;
        this.battleBox = this.scene.add.rectangle(rightBoxX, top + boxH / 2, boxW, boxH, 0x2c3e50, 1);
        this.battleBox.setStrokeStyle(2, GameConfig.colors.border);
        this.battleCountLabel = this.scene.add.text(this.battleBox.x - boxW / 2 + 8, this.battleBox.y, '上阵数:', { fontSize: '14px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.battleCountLabel.setOrigin(0, 0.5);
        this.battleCountText = this.scene.add.text(this.battleBox.x + 16, this.battleBox.y, '0/10', { fontSize: '20px', fill: '#2ecc71', fontFamily: 'Microsoft YaHei', fontStyle: 'bold' });
        this.battleCountText.setOrigin(0, 0.5);
        this.battleBox.setDepth(uiDepth); this.battleCountLabel.setDepth(uiDepth); this.battleCountText.setDepth(uiDepth);

        // 第二行：等级+经验条（左，宽一些） + 金币（右）
        const row2Y = top + boxH + gapY + boxH / 2;
        const wideW = boxW;
        this.levelBox = this.scene.add.rectangle(left + wideW / 2, row2Y, wideW, boxH, 0x2c3e50, 1);
        this.levelBox.setStrokeStyle(2, GameConfig.colors.border);
        this.levelLabel = this.scene.add.text(this.levelBox.x - wideW / 2 + 8, this.levelBox.y, '等级:', { fontSize: '14px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.levelLabel.setOrigin(0, 0.5);
        this.levelText = this.scene.add.text(this.levelBox.x - wideW / 2 + 60, this.levelBox.y, '1', { fontSize: '18px', fill: '#3498db', fontFamily: 'Microsoft YaHei', fontStyle: 'bold' });
        this.levelText.setOrigin(0, 0.5);
        this.expBarBg = this.scene.add.rectangle(this.levelBox.x - wideW / 2 + 58, this.levelBox.y + 14, 84, 10, 0x34495e);
        this.expBarBg.setOrigin(0, 0.5);
        this.expBar = this.scene.add.rectangle(this.levelBox.x - wideW / 2 + 58, this.levelBox.y + 14, 0, 8, 0x3498db);
        this.expBar.setOrigin(0, 0.5);
        this.expText = this.scene.add.text(this.levelBox.x - wideW / 2 + 58, this.levelBox.y - 14, '0/2', { fontSize: '12px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.expText.setOrigin(0, 0.5);
        this.levelBox.setDepth(uiDepth); this.levelLabel.setDepth(uiDepth); this.levelText.setDepth(uiDepth); this.expBarBg.setDepth(uiDepth); this.expBar.setDepth(uiDepth); this.expText.setDepth(uiDepth);

        // 金币
        this.goldBox = this.scene.add.rectangle(rightBoxX, row2Y, boxW, boxH, 0x2c3e50, 1);
        this.goldBox.setStrokeStyle(2, GameConfig.colors.border);
        this.goldIcon = this.scene.add.text(this.goldBox.x - boxW / 2 + 8, this.goldBox.y, '💰', { fontSize: '18px' });
        this.goldIcon.setOrigin(0, 0.5);
        this.goldText = this.scene.add.text(this.goldBox.x - boxW / 2 + 36, this.goldBox.y, '10', { fontSize: '20px', fill: '#ffd700', fontFamily: 'Microsoft YaHei', fontStyle: 'bold' });
        this.goldText.setOrigin(0, 0.5);
        this.goldBox.setDepth(uiDepth); this.goldIcon.setDepth(uiDepth); this.goldText.setDepth(uiDepth);

        // 第三行：购买经验 与 刷新
        const row3Y = row2Y + boxH + gapY + boxH / 2;
        // 购买经验
        this.buyExpBtn = this.scene.add.rectangle(left + boxW / 2, row3Y, boxW, boxH, 0x2c3e50, 1);
        this.buyExpBtn.setStrokeStyle(2, GameConfig.colors.border);
        this.buyExpBtn.setInteractive({ useHandCursor: true });
        const expCost = GameConfig.economy.buyExpCost;
        const expVal = GameConfig.economy.buyExpValue;
        this.buyExpText = this.scene.add.text(this.buyExpBtn.x, this.buyExpBtn.y - 6, '购买经验', { fontSize: '14px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.buyExpText.setOrigin(0.5);
        this.buyExpSub = this.scene.add.text(this.buyExpBtn.x, this.buyExpBtn.y + 10, `+${expVal} (${expCost}💰)`, { fontSize: '12px', fill: '#ffd700', fontFamily: 'Microsoft YaHei' });
        this.buyExpSub.setOrigin(0.5);
        this.buyExpBtn.on('pointerdown', () => this.onBuyExp());
        this.buyExpBtn.setDepth(uiDepth); this.buyExpText.setDepth(uiDepth); this.buyExpSub.setDepth(uiDepth);

        // 刷新（移入面板内）
        this.refreshBtn = this.scene.add.rectangle(rightBoxX, row3Y, boxW, boxH, 0x3498db, 1);
        this.refreshBtn.setStrokeStyle(2, 0xffffff);
        this.refreshBtn.setInteractive({ useHandCursor: true });
        this.refreshBtnText = this.scene.add.text(this.refreshBtn.x, this.refreshBtn.y, `刷新 (${this.scene.shopSystem.config.refreshCost}💰)`, { fontSize: '14px', fill: '#ffffff', fontFamily: 'Microsoft YaHei' });
        this.refreshBtnText.setOrigin(0.5);
        this.refreshBtn.on('pointerdown', () => this.scene.shopSystem.onRefreshClick());
        this.refreshBtn.setDepth(uiDepth); this.refreshBtnText.setDepth(uiDepth);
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
        
        // 更新等级
        this.levelText.setText(state.level.toString());
        
        // 更新经验条
        const maxExp = GameConfig.economy.expPerLevel[state.level] || 200;
        const expPercent = state.exp / maxExp;
        this.expBar.width = 84 * expPercent;
        this.expText.setText(`${state.exp}/${maxExp}`);
        
        // 检查升级
		if (state.exp >= maxExp && state.level < GameConfig.economy.expPerLevel.length - 1) {
			state.level++;
			state.exp = 0;
			// 升级时解锁上阵+1（不超过战斗区硬上限）
			const hardCap = GameConfig.battleArea.maxHeroes;
			if (typeof state.maxDeployed === 'number') {
				if (state.maxDeployed < hardCap) {
					state.maxDeployed++;
					this.scene.shopSystem.showMessage(`上阵上限 +1（${state.maxDeployed}）`, 0x2ecc71);
				}
			} else {
				// 兼容旧存档：若无字段则初始化为3
				state.maxDeployed = 3;
			}
			this.showLevelUp();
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
}

