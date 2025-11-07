/**
 * 拖拽系统
 * 管理英雄的拖拽、放置和回收功能
 */
class DragSystem {
    /**
     * 构造函数 - 创建拖拽系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.draggedHero = null;
        this.originalPosition = null;
        this.isDragging = false;
        this.dragHalo = null; // 拖拽时的白色半透明圆形背景
        
        // 长按开启拖拽，避免误触（单位：毫秒）
        this.scene.input.dragTimeThreshold = 300;
        // 轻微移动阈值，进一步防止误触
        this.scene.input.dragDistanceThreshold = 6;
        
        // 设置所有格子为放置区域
        this.setupDropZones();
        
        // 创建回收区
        this.createRecycleZone();
        
        // 设置拖拽事件监听
        this.setupDragListeners();
    }

    /**
     * 创建并显示拖拽光晕（白色半透明圆）
     * @param {Hero} hero - 当前拖拽的英雄
     */
    showDragHalo(hero) {
        const radius = (GameConfig.ui && GameConfig.ui.dragHaloRadius) ? GameConfig.ui.dragHaloRadius : 110;
        // 用 Graphics 画一个半透明白色圆，并加一层浅色描边
        const g = this.scene.add.graphics();
        g.fillStyle(0xffffff, 0.2);
        g.fillCircle(0, 0, radius);
        g.lineStyle(4, 0x95a5a6, 0.45);
        g.strokeCircle(0, 0, radius);
        g.setDepth(1000);
        g.x = hero.container.x;
        g.y = hero.container.y;
        this.dragHalo = g;
    }

    /**
     * 更新拖拽光晕的位置
     * @param {number} x - 新的X坐标
     * @param {number} y - 新的Y坐标
     */
    updateDragHaloPosition(x, y) {
        if (this.dragHalo) {
            this.dragHalo.x = x;
            this.dragHalo.y = y;
        }
    }

    /**
     * 隐藏并销毁拖拽光晕
     */
    hideDragHalo() {
        if (this.dragHalo) {
            this.dragHalo.destroy();
            this.dragHalo = null;
        }
    }
    
    /**
     * 设置所有格子为放置区域
     */
    setupDropZones() {
        // 只设置备战区格子为放置区（战斗区不再有格子）
        this.scene.prepCells.forEach(cell => {
            if (cell.bg && cell.bg.input) {
                cell.bg.input.dropZone = true;
            }
        });
    }
    
    /**
     * 创建回收区
     */
    createRecycleZone() {
        // 动态定位到备战区右侧，保持与开战按钮对齐
        const prep = GameConfig.prepArea;
        const rowEndX = prep.startX + prep.cols * (prep.cellSize + prep.gap) - prep.gap;
        const x = rowEndX + 80;
        const y = prep.startY + Math.floor(prep.cellSize / 2);
        
        // 回收区背景（适当放大，便于投放）
        this.recycleZone = this.scene.add.rectangle(x, y, 160, 80, 0xe74c3c, 0.8);
        this.recycleZone.setStrokeStyle(3, 0xffffff);
        this.recycleZone.setVisible(false);
        this.recycleZone.setDepth(1000);
        
        // 回收区图标和文字
        this.recycleIcon = this.scene.add.text(x, y - 10, '♻️', {
            fontSize: '24px'
        });
        this.recycleIcon.setOrigin(0.5);
        this.recycleIcon.setVisible(false);
        this.recycleIcon.setDepth(1001);
        
        this.recycleText = this.scene.add.text(x, y + 15, '回收英雄', {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        });
        this.recycleText.setOrigin(0.5);
        this.recycleText.setVisible(false);
        this.recycleText.setDepth(1001);
        
        // 设置为放置区域
        this.recycleZone.setInteractive();
        this.recycleZone.input.dropZone = true;
        this.recycleZone.isRecycleZone = true;
    }
    
    /**
     * 设置拖拽事件监听器
     */
    setupDragListeners() {
        // 开始拖拽
        this.scene.input.on('dragstart', (pointer, gameObject) => {
            if (!gameObject.hero) return;
            
            // 战斗阶段禁止拖拽
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            
            this.draggedHero = gameObject.hero;
            this.isDragging = true;
            
            // 记录原始位置
            this.originalPosition = {
                x: this.draggedHero.container.x,
                y: this.draggedHero.container.y,
                gridCell: this.draggedHero.gridPosition
            };
            
            // 提升层级（英雄在光晕之上）
            this.draggedHero.container.setDepth(1001);

            // 立即将英雄移动到指针位置，避免起手位移偏差
            this.draggedHero.setPosition(pointer.x, pointer.y);
            // 放大英雄并显示拖拽光晕
            this.scene.tweens.add({
                targets: this.draggedHero.container,
                scaleX: 1.2,
                scaleY: 1.2,
                duration: 120,
                ease: 'Quad.Out'
            });
            this.showDragHalo(this.draggedHero);

            // 显示回收区
            this.showRecycleZone();
        });
        
        // 拖拽中
        this.scene.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            if (!gameObject.hero) return;
            // 战斗阶段禁止拖拽跟随，直接忽略
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            
            // 使用指针坐标，确保居中跟随，不受子对象原点影响
            gameObject.hero.setPosition(pointer.x, pointer.y);
            // 跟随移动拖拽光晕
            this.updateDragHaloPosition(pointer.x, pointer.y);
        });
        
        // 拖拽结束
        this.scene.input.on('dragend', (pointer, gameObject, dropped) => {
            if (!gameObject.hero) return;
            // 战斗阶段不做任何位置变动处理
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            
            const hero = gameObject.hero;
            
            // 如果没有放置到有效位置，返回原位
            if (!dropped) {
                this.returnToOriginalPosition(hero);
            }
            // 若未成功投放到任何 dropZone，则判定是否在回收区范围内，支持“近似投放”
            if (!dropped && this.recycleZone.visible) {
                const rz = this.recycleZone;
                const halfW = rz.width / 2;
                const halfH = rz.height / 2;
                const inRecycle = pointer.x >= (rz.x - halfW) && pointer.x <= (rz.x + halfW)
                    && pointer.y >= (rz.y - halfH) && pointer.y <= (rz.y + halfH);
                if (inRecycle) {
                    this.recycleHero(hero);
                    // 结束处理
                    this.hideRecycleZone();
                    this.draggedHero = null;
                    this.originalPosition = null;
                    this.isDragging = false;
                    hero.container.setDepth(0);
                    return;
                }
            }

            // 收起回收区
            this.hideRecycleZone();
            
            // 重置状态
            this.draggedHero = null;
            this.originalPosition = null;
            this.isDragging = false;
            hero.container.setDepth(0);

            // 恢复/设置缩放并移除光晕（战斗区内保持放大）
            const b = this.scene.battleBounds;
            const isWithinBattle = (h) => h && h.container && h.container.x >= b.left && h.container.x <= b.right && h.container.y >= b.top && h.container.y <= b.bottom;
            const battleScale = (GameConfig.ui && GameConfig.ui.battleHeroScale) ? GameConfig.ui.battleHeroScale : 1.25;
            const targetScale = isWithinBattle(hero) ? battleScale : 1;
            this.scene.tweens.add({
                targets: hero.container,
                scaleX: targetScale,
                scaleY: targetScale,
                duration: 120,
                ease: 'Quad.Out'
            });
            this.hideDragHalo();
        });
        
        // 放置到目标
        this.scene.input.on('drop', (pointer, gameObject, dropZone) => {
            if (!gameObject.hero) return;
            // 战斗阶段禁止放置
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            
            const hero = gameObject.hero;
            
            // 如果是回收区
            if (dropZone.isRecycleZone) {
                this.recycleHero(hero);
                return;
            }
            
            // 如果是格子
            if (dropZone.gridCell) {
                this.placeHeroOnGrid(hero, dropZone.gridCell);
                return;
            }

            // 如果是战斗区（自由放置）
            if (dropZone.isBattleArea) {
                this.placeHeroInBattleArea(hero, pointer.x, pointer.y);
                return;
            }
        });
        
        // 格子悬停效果
        this.scene.input.on('dragenter', (pointer, gameObject, dropZone) => {
            // 战斗阶段不显示悬停高亮
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            if (dropZone.gridCell && dropZone.gridCell.isEmpty()) {
                dropZone.gridCell.highlight();
            }
        });
        
        this.scene.input.on('dragleave', (pointer, gameObject, dropZone) => {
            // 战斗阶段不处理格子高亮
            if (this.scene.gameState.phase === 'battle') {
                return;
            }
            if (dropZone.gridCell) {
                dropZone.gridCell.unhighlight();
            }
        });
    }
    
    /**
     * 将英雄放置到格子上（现在只能放到备战区）
     * @param {Hero} hero - 英雄对象
     * @param {GridCell} targetCell - 目标格子
     */
    placeHeroOnGrid(hero, targetCell) {
        // 检查格子是否为空
        if (!targetCell.isEmpty()) {
            this.returnToOriginalPosition(hero);
            return;
        }
        
        // 只允许放置到备战区格子
        if (targetCell.type !== 'prep') {
            this.returnToOriginalPosition(hero);
            return;
        }
        
        // 清空原来的格子
        if (this.originalPosition.gridCell) {
            this.originalPosition.gridCell.clear();
        }
        
        // 放置到新格子
        const { x, y } = targetCell.getCenter();
        hero.setPosition(x, y);
        targetCell.occupy(hero);
        // 备战区显示卡片背景
        if (typeof hero.setCardBackgroundVisible === 'function') {
            hero.setCardBackgroundVisible(true);
        }
        // 备战区恢复正常缩放
        hero.container.setScale(1);
        
        // 从战斗区数组移除，确保计数更新
        const battleIdx = this.scene.battleHeroes.indexOf(hero);
        if (battleIdx > -1) {
            this.scene.battleHeroes.splice(battleIdx, 1);
        }

        // 确保英雄在备战区数组中
        hero.isInBattle = false;
        if (!this.scene.prepHeroes.includes(hero)) {
            this.scene.prepHeroes.push(hero);
        }
        
        // 更新顶部上阵显示
        if (this.scene.uiSystem && this.scene.uiSystem.updateUI) {
            this.scene.uiSystem.updateUI();
        }

        // 检查是否可以合成
        if (this.scene.mergeSystem) {
            this.scene.mergeSystem.checkAndMerge();
        }

        // 备战阶段：为放入格子的英雄开启待机缩放动画
        if (this.scene.gameState.phase === 'prep' && typeof this.scene.startPrepIdleForHero === 'function') {
            this.scene.startPrepIdleForHero(hero);
        }
    }

    /**
     * 将英雄放置到战斗区域的自由位置
     * @param {Hero} hero - 英雄对象
     * @param {number} x - 放置的x坐标
     * @param {number} y - 放置的y坐标
     */
    placeHeroInBattleArea(hero, x, y) {
		// 检查上阵人数是否达到上限（按场上坐标统计，避免数组不同步造成溢出）
		// 注意：拖拽时英雄已随指针进入战斗区，为避免误判，统计时先排除当前拖拽的英雄，再计算“放下后的计划人数”。
        const b = this.scene.battleBounds;
        const isWithinBattle = (h) => h && h.container && h.container.x >= b.left && h.container.x <= b.right && h.container.y >= b.top && h.container.y <= b.bottom;
        // 使用“拖拽开始时”的原始位置判断是否本就处于战斗区
        let alreadyOnField = false;
        if (this.originalPosition) {
            if (this.originalPosition.gridCell) {
                // 原来在备战格子
                alreadyOnField = false;
            } else {
                const ox = this.originalPosition.x, oy = this.originalPosition.y;
                alreadyOnField = ox >= b.left && ox <= b.right && oy >= b.top && oy <= b.bottom;
            }
        } else {
            // 兜底：没有记录则以当前坐标判定
            alreadyOnField = isWithinBattle(hero);
        }
		const allHeroes = [...this.scene.prepHeroes, ...this.scene.battleHeroes];
		const currentDeployedExcludingSelf = allHeroes.filter(h => h && h !== hero && h.isAlive && isWithinBattle(h)).length;
		const plannedDeployed = alreadyOnField ? currentDeployedExcludingSelf : currentDeployedExcludingSelf + 1;
		const maxAllowed = (this.scene.gameState && typeof this.scene.gameState.maxDeployed === 'number')
			? this.scene.gameState.maxDeployed
			: GameConfig.battleArea.maxHeroes;
		if (plannedDeployed > maxAllowed) {
			// 超出上限，提示并回到原位
			this.returnToOriginalPosition(hero);
			if (this.scene.shopSystem && this.scene.shopSystem.showMessage) {
				this.scene.shopSystem.showMessage(`上阵数已达上限（${maxAllowed}）`, 0xff0000);
			}
			return;
		}

		// 清空原来占用的备战格子
		if (this.originalPosition && this.originalPosition.gridCell) {
			this.originalPosition.gridCell.clear();
		}

        // 约束位置在战斗区内，留一定边距
        const clampedX = Phaser.Math.Clamp(x, b.left + 30, b.right - 30);
        const clampedY = Phaser.Math.Clamp(y, b.top + 30, b.bottom - 30);
        hero.setPosition(clampedX, clampedY);
        // 战斗区隐藏卡片背景
        if (typeof hero.setCardBackgroundVisible === 'function') {
            hero.setCardBackgroundVisible(false);
        }
        // 战斗区放大显示
        const battleScale = (GameConfig.ui && GameConfig.ui.battleHeroScale) ? GameConfig.ui.battleHeroScale : 1.25;
        hero.container.setScale(battleScale);

        // 更新数组归属：从备战区移除，加入战斗区
        const idx = this.scene.prepHeroes.indexOf(hero);
        if (idx > -1) this.scene.prepHeroes.splice(idx, 1);
		if (!this.scene.battleHeroes.includes(hero)) this.scene.battleHeroes.push(hero);

        // 当前为准备阶段，标记即可（真正开始战斗时会改为true）
        hero.isInBattle = false;
		hero.gridPosition = null;

		// 更新顶部上阵显示
		if (this.scene.uiSystem && this.scene.uiSystem.updateUI) {
			this.scene.uiSystem.updateUI();
		}
		
		// 检查是否可以合成
		if (this.scene.mergeSystem) {
			this.scene.mergeSystem.checkAndMerge();
		}

        // 若仍处于准备阶段，为战斗区中的英雄也添加待机缩放动画
        if (this.scene.gameState.phase === 'prep' && typeof this.scene.startPrepIdleForHero === 'function') {
            this.scene.startPrepIdleForHero(hero);
        }
    }
    
    /**
     * 回收英雄
     * @param {Hero} hero - 要回收的英雄
     */
    recycleHero(hero) {
        // 计算返还金币
        const refund = Math.floor(hero.cost * GameConfig.economy.sellRatio);
        this.scene.gameState.gold += refund;
        
        // 清空格子
        if (hero.gridPosition) {
            hero.gridPosition.clear();
        }
        
        // 从数组中移除
        const battleIndex = this.scene.battleHeroes.indexOf(hero);
        if (battleIndex > -1) {
            this.scene.battleHeroes.splice(battleIndex, 1);
        }
        
        const prepIndex = this.scene.prepHeroes.indexOf(hero);
        if (prepIndex > -1) {
            this.scene.prepHeroes.splice(prepIndex, 1);
        }
        
        // 移除后更新UI（金币与上阵人数）
        if (this.scene.uiSystem && this.scene.uiSystem.updateUI) {
            this.scene.uiSystem.updateUI();
        }

        // 播放回收动画
        this.scene.tweens.add({
            targets: hero.container,
            x: this.recycleZone.x,
            y: this.recycleZone.y,
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                hero.destroy();
            }
        });
        
        this.scene.shopSystem.showMessage(`+${refund} 💰`, 0xffd700);
    }
    
    /**
     * 返回原始位置
     * @param {Hero} hero - 英雄对象
     */
    returnToOriginalPosition(hero) {
        if (!this.originalPosition) return;
        // 直接回到原位（无动画）
        hero.setPosition(this.originalPosition.x, this.originalPosition.y);
    }
    
    /**
     * 显示回收区
     */
    showRecycleZone() {
        this.recycleZone.setVisible(true);
        this.recycleIcon.setVisible(true);
        this.recycleText.setVisible(true);
    }
    
    /**
     * 隐藏回收区
     */
    hideRecycleZone() {
        this.scene.tweens.killTweensOf([this.recycleZone, this.recycleIcon, this.recycleText]);
        this.recycleZone.setVisible(false);
        this.recycleIcon.setVisible(false);
        this.recycleText.setVisible(false);
    }
    
    /**
     * 高亮有效的放置格子
     */
    highlightValidCells() {
        // 只高亮备战区的空格子
        this.scene.prepCells.forEach(cell => {
            if (cell.isEmpty()) {
                cell.highlight();
            }
        });
    }
    
    /**
     * 取消所有格子高亮
     */
    unhighlightAllCells() {
        this.scene.prepCells.forEach(cell => {
            cell.unhighlight();
        });
    }

    /**
     * 高亮战斗区边框
     */
    highlightBattleArea() {
        if (!this.scene.battleAreaFrame) return;
        this.scene.battleAreaFrame.setStrokeStyle(4, 0xf39c12);
        this.scene.tweens.add({
            targets: this.scene.battleAreaFrame,
            alpha: 0.9,
            duration: 200
        });
    }

    /**
     * 取消战斗区边框高亮
     */
    unhighlightBattleArea() {
        if (!this.scene.battleAreaFrame) return;
        this.scene.battleAreaFrame.setStrokeStyle(4, 0xf1c40f);
        this.scene.tweens.add({
            targets: this.scene.battleAreaFrame,
            alpha: 0.6,
            duration: 200
        });
    }
}

