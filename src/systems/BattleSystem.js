/**
 * 战斗系统
 * 管理战斗流程、怪物生成和战斗逻辑
 */
class BattleSystem {
    /**
     * 构造函数 - 创建战斗系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.config = GameConfig.battle;
        this.battleInProgress = false;
    }
    
    /**
     * 开始战斗
     * 说明：在真正开始战斗前，会根据当前位置将英雄归类到 battleHeroes 中，
     * 并进行上阵人数与空军校验；若不满足条件会给出提示并中止本次开战。
     */
    startBattle() {
        // 检查是否有可参战的英雄（任一数组有即可；具体校验在 deployHeroesToBattle 内按坐标判定）
        if (this.scene.prepHeroes.length === 0 && this.scene.battleHeroes.length === 0) {
            this.scene.shopSystem.showMessage('没有可参战的英雄！', 0xff0000);
            return;
        }
        
        // 切换到战斗阶段
        this.scene.gameState.phase = 'battle';
        this.battleInProgress = true;

        // 停止备战期待机动画（英雄与怪物预览）
        if (typeof this.scene.stopPrepIdleAnimations === 'function') {
            this.scene.stopPrepIdleAnimations();
        }
        
        // 显示战斗阶段
        this.scene.uiSystem.showPhase('battle');

        // 清除准备阶段的怪物位置预览
        if (this.scene.clearMonsterPreview) {
            this.scene.clearMonsterPreview();
        }
        
        // 禁用UI交互
        this.scene.uiSystem.disableBattleButton();
        this.scene.shopSystem.disable();
        
        // 在战斗开始前记录所有英雄的“战前起始位置”，用于战后还原
        // 记录规则：
        // - 若英雄在备战区格子上，则记录其格子引用
        // - 若英雄已在战斗区，则记录其当前位置坐标
        const recordPreBattle = (hero) => {
            hero.preBattleState = null;
            if (hero.gridPosition && hero.gridPosition.type === 'prep') {
                hero.preBattleState = { type: 'prep', cell: hero.gridPosition };
            } else {
                hero.preBattleState = { type: 'battle', x: hero.container.x, y: hero.container.y };
            }
        };
        this.scene.prepHeroes.forEach(recordPreBattle);
        this.scene.battleHeroes.forEach(recordPreBattle);

        // 将备战区的英雄移动到战斗区（已在战斗区的英雄保持原位）并做上阵限制校验
        const ok = this.deployHeroesToBattle();
        if (!ok) {
            // 失败则回退到准备阶段
            this.scene.gameState.phase = 'prep';
            this.battleInProgress = false;
            this.scene.uiSystem.enableBattleButton();
            this.scene.shopSystem.enable();
            return;
        }

        // 标记所有战斗区英雄进入战斗
        this.scene.battleHeroes.forEach(h => { h.isInBattle = true; });
        
        // 为所有英雄初始化技能
        this.scene.battleHeroes.forEach(hero => {
            if (hero.isAlive && this.scene.skillSystem) {
                this.scene.skillSystem.initHeroSkill(hero);
            }
        });
        
        // 生成怪物
        this.spawnMonsters();
        
        // 开始战斗循环
        this.battleLoop();
    }
    
    /**
     * 将备战区英雄部署到战斗区
     * 返回：true 表示可以开战，false 表示人数超限或无人上阵
     */
    deployHeroesToBattle() {
        const b = this.scene.battleBounds;
        const isWithinBattle = (h) => h && h.container && h.container.x >= b.left && h.container.x <= b.right && h.container.y >= b.top && h.container.y <= b.bottom;

        // 基于“坐标在战斗区内”的事实来归类英雄，避免数组不同步导致的错误
        const allHeroes = [...this.scene.prepHeroes, ...this.scene.battleHeroes];
        const unique = Array.from(new Set(allHeroes));
        const onField = unique.filter(h => h && h.isAlive && isWithinBattle(h));
        const offField = unique.filter(h => !onField.includes(h));

        // 上阵人数硬校验
        const cap = (this.scene.gameState && typeof this.scene.gameState.maxDeployed === 'number')
            ? this.scene.gameState.maxDeployed
            : GameConfig.battleArea.maxHeroes;
        if (onField.length === 0) {
            this.scene.shopSystem.showMessage('没有在战场的英雄，无法开始战斗', 0xff0000);
            return false;
        }
        if (onField.length > cap) {
            this.scene.shopSystem.showMessage(`上阵数超过上限（${onField.length}/${cap}），请移出多余英雄`, 0xff0000);
            return false;
        }

        // 清理上阵英雄的备战格子引用
        onField.forEach(hero => {
            if (hero.gridPosition) {
                hero.gridPosition.clear && hero.gridPosition.clear();
                hero.gridPosition = null;
            }
        });

        // 统一数组归属
        this.scene.battleHeroes = onField.slice();
        this.scene.prepHeroes = offField.slice();

        // 更新UI上的上阵人数
        if (this.scene.uiSystem && this.scene.uiSystem.updateUI) {
            this.scene.uiSystem.updateUI();
        }

        return true;
    }
    
    /**
     * 生成怪物（在战斗区内随机位置）
     */
    spawnMonsters() {
        const monsterInfo = this.getMonsterPool();
        const round = this.scene.gameState.round;
        const bounds = this.scene.battleBounds;
        // 若存在准备阶段的预览位置，则优先使用，使战斗开始位置与预览一致
        const previewPositions = Array.isArray(this.scene.monsterPreviewPositions)
            ? this.scene.monsterPreviewPositions.slice()
            : null;
        
        // Boss关卡
        if (monsterInfo.isBoss) {
            const enhancedData = this.enhanceMonster(monsterInfo.data);
            
            // Boss生成在战斗区中央偏右（修正：使用right/left与bottom/top计算宽高）
            const areaWidth = bounds.right - bounds.left;
            const areaHeight = bounds.bottom - bounds.top;
            let x = bounds.left + areaWidth * 0.7;
            let y = bounds.top + areaHeight * 0.5;
            if (previewPositions && previewPositions.length > 0) {
                // 使用预览位置
                const p = previewPositions[0];
                x = Phaser.Math.Clamp(p.x, bounds.left + 30, bounds.right - 30);
                y = Phaser.Math.Clamp(p.y, bounds.top + 30, bounds.bottom - 30);
            }
            
            const boss = new Monster(this.scene, enhancedData, x, y);
            this.scene.monsters.push(boss);
            
            // Boss生成动画（使用可配置的放大倍数）
            boss.container.setScale(0);
            this.scene.tweens.add({
                targets: boss.container,
                scaleX: (GameConfig.rendering && GameConfig.rendering.bossScale) ? GameConfig.rendering.bossScale : 1.8,
                scaleY: (GameConfig.rendering && GameConfig.rendering.bossScale) ? GameConfig.rendering.bossScale : 1.8,
                duration: 800,
                ease: 'Back.easeOut'
            });
            
            // 显示Boss提示
            this.showBossWarning(enhancedData.name);
        } else {
            // 普通关卡 - 根据关卡段确定怪物数量（若有预览位置则以预览数量为准）
            const countConfig = this.getMonsterCountConfig(round);
            const monsterCount = (previewPositions && previewPositions.length > 0)
                ? previewPositions.length
                : Phaser.Math.Between(countConfig.min, countConfig.max);
            
            for (let i = 0; i < monsterCount; i++) {
                // 随机选择怪物
                const monsterData = Phaser.Utils.Array.GetRandom(monsterInfo.data);
                const enhancedData = this.enhanceMonster(monsterData);
                
                // 使用预览位置；若无预览则在战斗区内随机生成（避免与现有怪物重叠）
                let x, y;
                if (previewPositions && previewPositions[i]) {
                    x = Phaser.Math.Clamp(previewPositions[i].x, bounds.left + 30, bounds.right - 30);
                    y = Phaser.Math.Clamp(previewPositions[i].y, bounds.top + 30, bounds.bottom - 30);
                } else {
                    const minDist = (GameConfig.crowd && GameConfig.crowd.separationRadius ? GameConfig.crowd.separationRadius * 3 : 84);
                    const spawnPos = this.getNonOverlappingMonsterSpawn(bounds, minDist, 24);
                    x = spawnPos.x;
                    y = spawnPos.y;
                }
                
                const monster = new Monster(this.scene, enhancedData, x, y);
                this.scene.monsters.push(monster);
                
                // 生成动画
                monster.container.setScale(0);
                this.scene.tweens.add({
                    targets: monster.container,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 500,
                    delay: i * 150,
                    ease: 'Back.easeOut'
                });
            }
        }

        // 使用完预览位置后立即清空，避免跨回合残留
        if (this.scene.monsterPreviewPositions && Array.isArray(this.scene.monsterPreviewPositions)) {
            this.scene.monsterPreviewPositions = [];
        }
    }

    /**
     * 计算一个不与现有怪物重叠的出生点（多次尝试）
     * @param {Object} bounds - 战斗区域边界，包含 left/right/top/bottom
     * @param {number} minDistance - 与其它怪物的最小间距（像素）
     * @param {number} maxAttempts - 最大随机尝试次数
     * @returns {{x:number, y:number}} 可用的出生坐标
     */
    getNonOverlappingMonsterSpawn(bounds, minDistance = 84, maxAttempts = 20) {
        const margin = 30; // 与边界的安全间距
        // 全战斗区域均匀采样（去除原先“右侧带”偏置）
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

            // 与现有怪物保持最小间距
            let ok = true;
            let nearest2 = Infinity;
            for (const m of this.scene.monsters) {
                if (!m || !m.isAlive || !m.container) continue;
                const dx = x - m.container.x;
                const dy = y - m.container.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < minDist2) { ok = false; break; }
                if (d2 < nearest2) nearest2 = d2;
            }

            // 记录最好的候选（离最近怪越远越好）
            const score = ok ? (nearest2 === Infinity ? 1e9 : nearest2) : -1;
            if (score > bestScore) {
                bestScore = score;
                best = { x, y };
                if (ok) break; // 找到满足条件的立即返回
            }
        }

        // 若多次尝试仍失败，则退而求其次使用当前最佳候选
        if (best) {
            return {
                x: Phaser.Math.Clamp(best.x, bounds.left + margin, bounds.right - margin),
                y: Phaser.Math.Clamp(best.y, bounds.top + margin, bounds.bottom - margin)
            };
        }

        // 理论不会到这，兜底放战斗区中心
        const areaWidth = bounds.right - bounds.left;
        const areaHeight = bounds.bottom - bounds.top;
        return {
            x: bounds.left + areaWidth * 0.5,
            y: bounds.top + areaHeight * 0.5
        };
    }
    
    /**
     * 获取怪物数量配置
     * @param {number} round - 当前回合
     * @returns {Object} {min, max}
     */
    getMonsterCountConfig(round) {
        if (round <= 5) return GameConfig.stageMonsterCount['1-5'];
        if (round <= 10) return GameConfig.stageMonsterCount['6-10'];
        if (round <= 15) return GameConfig.stageMonsterCount['11-15'];
        if (round <= 20) return GameConfig.stageMonsterCount['16-20'];
        if (round <= 25) return GameConfig.stageMonsterCount['21-25'];
        return GameConfig.stageMonsterCount['26-30'];
    }
    
    /**
     * 显示Boss警告
     * @param {string} bossName - Boss名称
     */
    showBossWarning(bossName) {
        const text = this.scene.add.text(640, 200, `⚠️ Boss来袭！\n${bossName}`, {
            fontSize: '36px',
            fill: '#ff0000',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6,
            align: 'center'
        });
        text.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                this.scene.tweens.add({
                    targets: text,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => text.destroy()
                });
            }
        });
    }
    
    /**
     * 根据回合获取怪物池
     * @returns {Array|Object} 怪物数据数组或Boss数据
     */
    getMonsterPool() {
        const round = this.scene.gameState.round;
        
        // Boss关卡
        if (round === 5) return { isBoss: true, data: GameConfig.monsters.boss_5 };
        if (round === 10) return { isBoss: true, data: GameConfig.monsters.boss_10 };
        if (round === 15) return { isBoss: true, data: GameConfig.monsters.boss_15 };
        if (round === 20) return { isBoss: true, data: GameConfig.monsters.boss_20 };
        if (round === 25) return { isBoss: true, data: GameConfig.monsters.boss_25 };
        if (round === 30) return { isBoss: true, data: GameConfig.monsters.boss_30 };
        
        // 普通关卡
        if (round <= 5) return { isBoss: false, data: GameConfig.monsters.normal_1_5 };
        if (round <= 10) return { isBoss: false, data: GameConfig.monsters.normal_6_10 };
        if (round <= 15) return { isBoss: false, data: GameConfig.monsters.normal_11_15 };
        if (round <= 20) return { isBoss: false, data: GameConfig.monsters.normal_16_20 };
        if (round <= 25) return { isBoss: false, data: GameConfig.monsters.normal_21_25 };
        return { isBoss: false, data: GameConfig.monsters.normal_26_30 };
    }
    
    /**
     * 增强怪物属性（根据回合数）
     * @param {Object} monsterData - 原始怪物数据
     * @returns {Object} 增强后的怪物数据
     */
    enhanceMonster(monsterData) {
        const round = this.scene.gameState.round;
        
        // Boss不额外增强（已经很强了）
        if (monsterData.isBoss) {
            return { ...monsterData };
        }
        
        // 普通怪物每回合增加10%属性
        const multiplier = 1 + (round - 1) * 0.1;
        
        return {
            ...monsterData,
            hp: Math.floor(monsterData.hp * multiplier),
            attack: Math.floor(monsterData.attack * multiplier),
            gold: Math.floor(monsterData.gold * (1 + round * 0.05)),
            exp: Math.floor(monsterData.exp * (1 + round * 0.05))
        };
    }
    
    /**
     * 战斗循环
     */
    battleLoop() {
        // 检查战斗是否结束
        if (!this.battleInProgress) return;
        
        const aliveHeroes = this.scene.battleHeroes.filter(h => h.isAlive);
        const aliveMonsters = this.scene.monsters.filter(m => m.isAlive);
        
        // 检查胜负
        if (aliveMonsters.length === 0) {
            // 胜利
            this.scene.time.delayedCall(1000, () => {
                this.onBattleEnd(true);
            });
            return;
        }
        
        if (aliveHeroes.length === 0) {
            // 失败
            this.scene.time.delayedCall(1000, () => {
                this.onBattleEnd(false);
            });
            return;
        }
        
        // 继续战斗循环
        this.scene.time.delayedCall(100, () => {
            this.battleLoop();
        });
    }
    
    /**
     * 更新战斗（每帧调用）
     * @param {number} time - 当前时间
     * @param {number} delta - 时间增量（毫秒）
     */
    update(time, delta) {
        if (!this.battleInProgress) return;
        
        const deltaSeconds = delta / 1000; // 转换为秒
        
        // 更新英雄（移动和攻击）
        this.scene.battleHeroes.forEach(hero => {
            if (!hero.isAlive) return;
            
            // 寻找最近的怪物
            const target = this.findNearestTarget(hero, this.scene.monsters);
            if (target) {
                // 同步目标到英雄，便于技能系统判断
                hero.target = target;
                const distance = Phaser.Math.Distance.Between(
                    hero.container.x,
                    hero.container.y,
                    target.container.x,
                    target.container.y
                );
                
                // 根据英雄自身range计算有效攻击距离（像素）
                const baseRange = this.config.attackRange; // 基础像素距离
                const multiplier = Math.max(1, hero.range || 1); // 英雄range作为倍数
                const heroAttackRange = baseRange * multiplier;
                
                // 如果距离大于攻击范围，移动靠近
                if (distance > heroAttackRange) {
                    this.moveTowards(hero, target, deltaSeconds);
                } else {
                    // 在攻击范围内，攻击目标
                    hero.attackTarget(target);
                }
            }
        });
        
        // 更新怪物（移动和攻击）
        this.scene.monsters.forEach(monster => {
            if (!monster.isAlive) return;
            
            // 寻找最近的英雄
            const target = this.findNearestTarget(monster, this.scene.battleHeroes);
            if (target) {
                const distance = Phaser.Math.Distance.Between(
                    monster.container.x,
                    monster.container.y,
                    target.container.x,
                    target.container.y
                );
                
                // 根据怪物射程（像素）计算有效攻击距离：基础像素 * 怪物range倍数（默认1）
                const baseRange = this.config.attackRange;
                const multiplier = Math.max(1, (monster.data && monster.data.range) || 1);
                const monsterAttackRange = baseRange * multiplier;

                // 如果距离大于攻击范围，移动靠近
                if (distance > monsterAttackRange) {
                    this.moveTowards(monster, target, deltaSeconds);
                } else {
                    // 在攻击范围内，攻击目标
                    monster.attackTarget(target);
                }
            }
        });

        // 邻居分离力：为靠得太近的单位施加轻微的推开矫正
        this.applySeparation(deltaSeconds);
    }

    /**
     * 为英雄与怪物应用邻居分离力，缓解重叠（软碰撞）
     * @param {number} deltaSeconds - 时间增量（秒）
     */
    applySeparation(deltaSeconds) {
        if (!GameConfig.crowd || !GameConfig.crowd.separationEnabled) return;
        const radius = GameConfig.crowd.separationRadius || 28;
        const strength = GameConfig.crowd.separationStrength || 80; // 像素/秒
        const cellSize = GameConfig.crowd.spatialHashCellSize || 48;
        const maxSpeed = GameConfig.crowd.maxSeparationSpeed || 140; // 像素/秒

        // 收集在场且存活的单位
        const units = [];
        this.scene.battleHeroes.forEach(h => { if (h && h.isAlive && h.container) units.push(h); });
        this.scene.monsters.forEach(m => { if (m && m.isAlive && m.container) units.push(m); });
        if (units.length <= 1) return;

        // 空间哈希表：减少近邻查询
        const grid = new Map();
        const keyOf = (x, y) => `${Math.floor(x / cellSize)},${Math.floor(y / cellSize)}`;
        for (const u of units) {
            const k = keyOf(u.container.x, u.container.y);
            if (!grid.has(k)) grid.set(k, []);
            grid.get(k).push(u);
        }

        const bounds = this.scene.battleBounds;
        const margin = 30; // 与边界的安全间距
        const maxStep = maxSpeed * deltaSeconds;
        const scale = strength * deltaSeconds;

        for (const me of units) {
            const cx = Math.floor(me.container.x / cellSize);
            const cy = Math.floor(me.container.y / cellSize);
            let steerX = 0;
            let steerY = 0;
            let count = 0;

            // 只检查自身栅格与周围8个栅格
            for (let ox = -1; ox <= 1; ox++) {
                for (let oy = -1; oy <= 1; oy++) {
                    const k = `${cx + ox},${cy + oy}`;
                    const bucket = grid.get(k);
                    if (!bucket) continue;
                    for (const nb of bucket) {
                        if (nb === me) continue;
                        const dx = me.container.x - nb.container.x;
                        const dy = me.container.y - nb.container.y;
                        const d2 = dx * dx + dy * dy;
                        if (d2 <= 0) continue;
                        if (d2 < radius * radius) {
                            const d = Math.sqrt(d2);
                            const w = (radius - d) / radius; // 越近权重越大
                            // 远离邻居的单位向量（推开）
                            steerX += (dx / d) * w;
                            steerY += (dy / d) * w;
                            count++;
                        }
                    }
                }
            }

            if (count > 0) {
                // 归一化并按强度与帧时间缩放
                const len = Math.hypot(steerX, steerY);
                if (len > 0.0001) {
                    let stepX = (steerX / len) * scale;
                    let stepY = (steerY / len) * scale;
                    // 限制单帧最大位移，避免抖动
                    const stepLen = Math.hypot(stepX, stepY);
                    if (stepLen > maxStep) {
                        const r = maxStep / stepLen;
                        stepX *= r;
                        stepY *= r;
                    }

                    // 应用并约束在战斗区域内
                    const nx = Phaser.Math.Clamp(me.container.x + stepX, bounds.left + margin, bounds.right - margin);
                    const ny = Phaser.Math.Clamp(me.container.y + stepY, bounds.top + margin, bounds.bottom - margin);
                    me.setPosition(nx, ny);
                }
            }
        }
    }
    
    /**
     * 移动单位向目标靠近
     * @param {Object} unit - 移动的单位（英雄或怪物）
     * @param {Object} target - 目标单位
     * @param {number} deltaSeconds - 时间增量（秒）
     */
    moveTowards(unit, target, deltaSeconds) {
        const dx = target.container.x - unit.container.x;
        const dy = target.container.y - unit.container.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            // 计算移动方向
            const dirX = dx / distance;
            const dirY = dy / distance;
            
            // 计算移动距离
            const moveDistance = this.config.moveSpeed * deltaSeconds;
            
            // 更新位置
            const newX = unit.container.x + dirX * moveDistance;
            const newY = unit.container.y + dirY * moveDistance;
            
            // 限制在战斗区域内
            const bounds = this.scene.battleBounds;
            const clampedX = Phaser.Math.Clamp(newX, bounds.left + 30, bounds.right - 30);
            const clampedY = Phaser.Math.Clamp(newY, bounds.top + 30, bounds.bottom - 30);
            
            unit.setPosition(clampedX, clampedY);
        }
    }
    
    /**
     * 寻找最近的目标
     * @param {Object} unit - 当前单位（英雄或怪物）
     * @param {Array} targets - 目标数组
     * @returns {Object|null} 最近的目标
     */
    findNearestTarget(unit, targets) {
        let nearestTarget = null;
        let nearestDistance = Infinity;
        
        targets.forEach(target => {
            if (!target.isAlive) return;
            
            const distance = Phaser.Math.Distance.Between(
                unit.container.x,
                unit.container.y,
                target.container.x,
                target.container.y
            );
            
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestTarget = target;
            }
        });
        
        return nearestTarget;
    }
    
    /**
     * 战斗结束
     * @param {boolean} win - 是否胜利
     */
    onBattleEnd(win) {
        this.battleInProgress = false;
        
        // 战斗结束：将存活英雄还原到战前记录的位置
        const survivors = this.scene.battleHeroes.filter(h => h.isAlive);
        const restoreHero = (hero) => {
            if (!hero || !hero.preBattleState) return;
            const state = hero.preBattleState;
            if (hero.gridPosition && hero.gridPosition.clear) {
                hero.gridPosition.clear();
            }
            hero.isInBattle = false;
            if (state.type === 'prep' && state.cell && state.cell.isEmpty && state.cell.isEmpty()) {
                const center = state.cell.getCenter ? state.cell.getCenter() : { x: hero.container.x, y: hero.container.y };
                hero.setPosition(center.x, center.y);
                state.cell.occupy(hero);
                if (!this.scene.prepHeroes.includes(hero)) {
                    this.scene.prepHeroes.push(hero);
                }
                const idx = this.scene.battleHeroes.indexOf(hero);
                if (idx > -1) this.scene.battleHeroes.splice(idx, 1);
            } else {
                const rx = state.x ?? hero.container.x;
                const ry = state.y ?? hero.container.y;
                hero.setPosition(rx, ry);
                hero.isInBattle = false; // 仍为准备阶段
                hero.gridPosition = null;
                // 根据坐标判断是否位于战斗区内，决定数组归属
                const b = this.scene.battleBounds;
                const within = rx >= b.left && rx <= b.right && ry >= b.top && ry <= b.bottom;
                if (within) {
                    // 在战斗区内：计入 battleHeroes（用于上阵人数与限制）
                    const pIdx = this.scene.prepHeroes.indexOf(hero);
                    if (pIdx > -1) this.scene.prepHeroes.splice(pIdx, 1);
                    if (!this.scene.battleHeroes.includes(hero)) this.scene.battleHeroes.push(hero);
                } else {
                    // 不在战斗区：计入 prepHeroes
                    const idx2 = this.scene.battleHeroes.indexOf(hero);
                    if (idx2 > -1) this.scene.battleHeroes.splice(idx2, 1);
                    if (!this.scene.prepHeroes.includes(hero)) this.scene.prepHeroes.push(hero);
                }
            }
            hero.preBattleState = null;
        };
        survivors.forEach(restoreHero);
        this.scene.battleHeroes = this.scene.battleHeroes.filter(h => h && h.isAlive);
        // 确保 prepHeroes 不包含已计入 battleHeroes 的对象
        this.scene.prepHeroes = this.scene.prepHeroes.filter(h => h && !this.scene.battleHeroes.includes(h));
        
        // 更新连胜连败记录
        if (win) {
            this.scene.gameState.winStreak++;
            this.scene.gameState.loseStreak = 0;
            this.scene.gameState.totalWins++;
            
            // 胜利奖励
            this.scene.gameState.gold += GameConfig.economy.winBonus;
            
            // 显示胜利信息（包含连胜信息）
            let message = '⭐ 胜利！';
            if (this.scene.gameState.winStreak >= 2) {
                message += ` ${this.scene.gameState.winStreak}连胜！`;
            }
            this.scene.shopSystem.showMessage(message, 0x2ecc71);
            
            // 清理怪物
            this.scene.monsters.forEach(monster => {
                if (monster.container) {
                    monster.destroy();
                }
            });
            this.scene.monsters = [];
            
            // 最终关判定：第30关胜利后直接结算游戏胜利
            const round = this.scene.gameState.round;
            if (round >= 30) {
                this.scene.time.delayedCall(2000, () => {
                    this.scene.gameOver(true);
                });
                return;
            }
            
            // 检查是否是Boss关卡（非最终关），显示神器选择
            if ([5, 10, 15, 20, 25].includes(round)) {
                this.scene.time.delayedCall(2000, () => {
                    this.scene.artifactSystem.showArtifactSelection(() => {
                        // 选择完神器后开始新回合
                        this.scene.time.delayedCall(500, () => {
                            this.scene.startNewRound();
                        });
                    });
                });
            } else {
                // 延迟后开始新回合
                this.scene.time.delayedCall(2000, () => {
                    this.scene.startNewRound();
                });
            }
        } else {
            this.scene.gameState.loseStreak++;
            this.scene.gameState.winStreak = 0;
            this.scene.gameState.totalLoses++;
            
            // 显示失败信息（包含连败信息）
            let message = '💀 失败...';
            if (this.scene.gameState.loseStreak >= 2) {
                message += ` ${this.scene.gameState.loseStreak}连败`;
            }
            this.scene.shopSystem.showMessage(message, 0xe74c3c);
            
            // 游戏结束
            this.scene.time.delayedCall(2000, () => {
                this.scene.gameOver(false);
            });
        }
        
        // 更新UI显示连胜连败
        this.scene.uiSystem.updateUI();
    }
    
    /**
     * 重置战斗系统
     */
    reset() {
        this.battleInProgress = false;
        
        // 清理怪物
        this.scene.monsters.forEach(monster => {
            if (monster.container) {
                monster.destroy();
            }
        });
        this.scene.monsters = [];
    }
}
