/**
 * 合成系统
 * 管理英雄星级合成逻辑
 */
class MergeSystem {
    /**
     * 构造函数 - 创建合成系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        
        // 星级属性加成配置
        this.starMultipliers = {
            1: { hp: 1.0, attack: 1.0 },
            2: { hp: 1.8, attack: 1.8 },
            3: { hp: 3.5, attack: 3.5 }  // 从3.2增加到3.5，鼓励追求3星
        };

        // 最高星级提示的节流控制（按分组key记录：id_star）
        // 避免三个3星长期存在时频繁弹出提示
        this.maxStarNoticeAtByKey = new Map();
        this.maxStarNoticeCooldownMs = 3000;
    }
    
    /**
     * 检查并执行合成
     * 扫描所有英雄，自动合成相同的英雄
     */
    checkAndMerge() {
        const allHeroes = [...this.scene.battleHeroes, ...this.scene.prepHeroes];
        
        // 按英雄ID和星级分组
        const heroGroups = {};
        
        allHeroes.forEach(hero => {
            if (!hero.isAlive) return;
            
            const key = `${hero.id}_${hero.star}`;
            if (!heroGroups[key]) {
                heroGroups[key] = [];
            }
            heroGroups[key].push(hero);
        });
        
        // 检查每组是否可以合成
        let mergedAny = false;
        for (const [key, heroes] of Object.entries(heroGroups)) {
            if (heroes.length >= 3) {
                // 解析分组星级（key: id_star）
                const parts = key.split('_');
                const starNum = parseInt(parts[1], 10) || heroes[0].star;
                if (starNum >= 3) {
                    // 已经是最高星级：只在节流间隔内提示一次并跳过合成
                    this.maybeShowMaxStarNotice(key);
                    continue;
                }
                this.mergeHeroes(heroes.slice(0, 3));
                mergedAny = true;
            }
        }
        
        // 如果发生了合成，递归检查是否还能继续合成
        if (mergedAny) {
            setTimeout(() => this.checkAndMerge(), 500);
        }
    }
    
    /**
     * 合成三个英雄为一个更高星级的英雄
     * @param {Array<Hero>} heroes - 要合成的三个英雄
     */
    mergeHeroes(heroes) {
        if (heroes.length !== 3) return;
        
        const firstHero = heroes[0];
        
        // 检查是否已经是3星
        if (firstHero.star >= 3) {
            const groupKey = `${firstHero.id}_${firstHero.star}`;
            this.maybeShowMaxStarNotice(groupKey);
            return;
        }
        
        // 获取第一个英雄的位置作为合成后英雄的位置
        const targetX = firstHero.container.x;
        const targetY = firstHero.container.y;
        const targetCell = firstHero.gridPosition;
        
        // 播放合成特效
        this.playMergeEffect(targetX, targetY);
        
        // 移除三个英雄
        heroes.forEach(hero => {
            this.removeHero(hero);
        });
        
        // 创建新的高星级英雄
        const newStar = firstHero.star + 1;
        const newHeroData = this.createUpgradedHeroData(firstHero.data, newStar);
        
        setTimeout(() => {
            const newHero = new Hero(this.scene, newHeroData, targetX, targetY);
            
            // 根据原英雄所在区域放置新英雄
            if (targetCell) {
                targetCell.occupy(newHero);
                newHero.gridPosition = targetCell;
                
                // 判断是在战斗区还是备战区
                if (this.scene.prepCells.includes(targetCell)) {
                    this.scene.prepHeroes.push(newHero);
                } else {
                    this.scene.battleHeroes.push(newHero);
                    // 若当前为准备阶段，则标记为未进入战斗，仅用于上阵计数
                    newHero.isInBattle = (this.scene.gameState && this.scene.gameState.phase === 'battle');
                }
            } else {
                // 无格子：按坐标判断是否位于战斗区
                const b = this.scene.battleBounds;
                const within = targetX >= b.left && targetX <= b.right && targetY >= b.top && targetY <= b.bottom;
                if (within) {
                    // 位于战斗区：加入 battleHeroes（准备阶段 isInBattle=false）
                    if (!this.scene.battleHeroes.includes(newHero)) this.scene.battleHeroes.push(newHero);
                    newHero.isInBattle = (this.scene.gameState && this.scene.gameState.phase === 'battle');
                    newHero.gridPosition = null;
                } else {
                    // 不在战斗区：尝试放入最近的空备战格
                    const emptyCell = this.scene.prepCells.find(c => c.isEmpty && c.isEmpty());
                    if (emptyCell) {
                        const { x, y } = emptyCell.getCenter ? emptyCell.getCenter() : { x: emptyCell.x, y: emptyCell.y };
                        newHero.setPosition(x, y);
                        emptyCell.occupy(newHero);
                        newHero.gridPosition = emptyCell;
                    }
                    if (!this.scene.prepHeroes.includes(newHero)) this.scene.prepHeroes.push(newHero);
                }
            }
            
            // 显示合成成功消息
            this.showMergeMessage(`${newHeroData.name} 升至 ${newStar}★！`, 0xffd700);
            
            // 播放升星动画
            this.playUpgradeAnimation(newHero);

            // 刷新UI以同步上阵人数与资源显示
            if (this.scene.uiSystem && this.scene.uiSystem.updateUI) {
                this.scene.uiSystem.updateUI();
            }
        }, 300);
    }
    
    /**
     * 创建升级后的英雄数据
     * @param {Object} baseData - 基础英雄数据
     * @param {number} newStar - 新星级
     * @returns {Object} 升级后的英雄数据
     */
    createUpgradedHeroData(baseData, newStar) {
        const multiplier = this.starMultipliers[newStar];
        
        return {
            ...baseData,
            star: newStar,
            hp: Math.floor(baseData.hp * multiplier.hp),
            attack: Math.floor(baseData.attack * multiplier.attack)
        };
    }
    
    /**
     * 移除英雄
     * @param {Hero} hero - 要移除的英雄
     */
    removeHero(hero) {
        // 从数组中移除
        const battleIndex = this.scene.battleHeroes.indexOf(hero);
        if (battleIndex > -1) {
            this.scene.battleHeroes.splice(battleIndex, 1);
        }
        
        const prepIndex = this.scene.prepHeroes.indexOf(hero);
        if (prepIndex > -1) {
            this.scene.prepHeroes.splice(prepIndex, 1);
        }
        
        // 清空格子
        if (hero.gridPosition) {
            hero.gridPosition.clear();
        }
        
        // 销毁显示对象
        hero.destroy();
    }
    
    /**
     * 播放合成特效
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    playMergeEffect(x, y) {
        // 创建光圈特效
        const circle = this.scene.add.circle(x, y, 5, 0xffd700, 0.8);
        
        this.scene.tweens.add({
            targets: circle,
            radius: 80,
            alpha: 0,
            duration: 500,
            onComplete: () => circle.destroy()
        });
        
        // 创建星星粒子效果
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const star = this.scene.add.text(x, y, '★', {
                fontSize: '20px',
                fill: '#ffd700'
            });
            star.setOrigin(0.5);
            
            const targetX = x + Math.cos(angle) * 60;
            const targetY = y + Math.sin(angle) * 60;
            
            this.scene.tweens.add({
                targets: star,
                x: targetX,
                y: targetY,
                alpha: 0,
                duration: 600,
                onComplete: () => star.destroy()
            });
        }
    }
    
    /**
     * 播放升星动画
     * @param {Hero} hero - 英雄对象
     */
    playUpgradeAnimation(hero) {
        // 放大后缩小动画
        this.scene.tweens.add({
            targets: hero.container,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 200,
            yoyo: true,
            repeat: 1
        });
        
        // 闪光效果
        this.scene.tweens.add({
            targets: hero.container,
            alpha: 0.5,
            duration: 100,
            yoyo: true,
            repeat: 3
        });
    }
    
    /**
     * 显示合成消息
     * @param {string} message - 消息内容
     * @param {number} color - 消息颜色
     */
    showMergeMessage(message, color) {
        const text = this.scene.add.text(640, 250, message, {
            fontSize: '28px',
            fill: `#${color.toString(16).padStart(6, '0')}`,
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 5
        });
        text.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 60,
            alpha: 0,
            duration: 1500,
            onComplete: () => text.destroy()
        });
    }

    /**
     * 在达到最高星级时按分组节流地展示提示
     * @param {string} groupKey 分组键（格式：id_star）
     */
    maybeShowMaxStarNotice(groupKey) {
        const now = Date.now();
        const last = this.maxStarNoticeAtByKey.get(groupKey) || 0;
        if (now - last < this.maxStarNoticeCooldownMs) return;
        this.maxStarNoticeAtByKey.set(groupKey, now);
        this.showMergeMessage('已达到最高星级！', 0xff0000);
    }
    
    /**
     * 检查指定英雄是否可以合成
     * @param {number} heroId - 英雄ID
     * @param {number} star - 星级
     * @returns {boolean} 是否可以合成
     */
    canMerge(heroId, star) {
        const allHeroes = [...this.scene.battleHeroes, ...this.scene.prepHeroes];
        const matchingHeroes = allHeroes.filter(h => h.id === heroId && h.star === star && h.isAlive);
        return matchingHeroes.length >= 3;
    }
    
    /**
     * 获取可以合成的英雄列表
     * @returns {Array} 可以合成的英雄组
     */
    getMergeableHeroes() {
        const allHeroes = [...this.scene.battleHeroes, ...this.scene.prepHeroes];
        const heroGroups = {};
        
        allHeroes.forEach(hero => {
            if (!hero.isAlive) return;
            
            const key = `${hero.id}_${hero.star}`;
            if (!heroGroups[key]) {
                heroGroups[key] = [];
            }
            heroGroups[key].push(hero);
        });
        
        // 返回数量>=3的组
        return Object.entries(heroGroups)
            .filter(([key, heroes]) => heroes.length >= 3)
            .map(([key, heroes]) => ({
                id: heroes[0].id,
                name: heroes[0].name,
                star: heroes[0].star,
                count: heroes.length,
                heroes: heroes
            }));
    }
}

