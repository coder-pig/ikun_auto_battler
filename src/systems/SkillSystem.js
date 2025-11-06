/**
 * 技能系统
 * 管理英雄技能的触发和效果
 */
class SkillSystem {
    /**
     * 构造函数 - 创建技能系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.skillCooldowns = new Map(); // 技能冷却时间记录
    }
    
    /**
     * 初始化英雄技能
     * @param {Hero} hero - 英雄对象
     */
    initHeroSkill(hero) {
        // 设置技能冷却时间（根据技能类型）
        const cooldown = this.getSkillCooldown(hero.skill);
        this.skillCooldowns.set(hero, {
            cooldown: cooldown,
            lastUseTime: 0,
            ready: true
        });
        
        // 添加技能相关属性
        hero.skillCooldown = cooldown;
        hero.lastSkillUse = 0;
    }
    
    /**
     * 获取技能冷却时间
     * @param {string} skillName - 技能名称
     * @returns {number} 冷却时间（毫秒）
     */
    getSkillCooldown(skillName) {
        // 根据技能类型返回不同的冷却时间
        const cooldownMap = {
            // 坦克技能 - 较短冷却
            '怒吼': 8000,
            '铁壁': 10000,
            '裸衣斗马超': 12000,
            '古之恶来': 15000,
            '青龙偃月': 10000,
            '拔矢啖睛': 8000,
            '七进七出': 12000,
            '无双': 10000,
            '过五关斩六将': 15000,
            
            // 近战技能 - 中等冷却
            '奋战': 12000,
            '狂骨': 0, // 被动技能
            '神速': 0, // 被动技能
            '天义': 10000,
            '奇袭': 0, // 被动技能
            '铁骑': 8000,
            '武圣': 0, // 被动技能
            '突袭': 12000,
            '天下无双': 15000,
            
            // 射手技能 - 中等冷却
            '精准': 0, // 被动技能
            '老将': 0, // 被动技能
            '连射': 6000,
            '巧变': 0, // 被动技能
            '烈弓': 10000,
            '结姻': 15000,
            '白衣渡江': 8000,
            '火计': 12000,
            '连弩': 8000,
            
            // 法师技能 - 较长冷却
            '妖术': 10000,
            '蛊惑': 12000,
            '离间': 15000,
            '胡笳': 10000,
            '鬼谋': 12000,
            '连环': 10000,
            '天妒': 15000,
            '八卦阵': 20000,
            
            // 牧师技能 - 较短冷却（优化治疗频率）
            '医术': 4000,  // 从5000降低
            '药剂': 8000,
            '洛神': 6000,  // 从8000降低
            '国色': 12000,
            '天香': 20000,
            '枭姬': 8000,
            '闭月': 12000,
            '悲歌': 18000,
            '回天术': 25000
        };
        
        return cooldownMap[skillName] || 10000;
    }
    
    /**
     * 更新技能冷却（每帧调用）
     * @param {number} time - 当前时间
     */
    update(time) {
        // 更新所有英雄的技能冷却
        this.scene.battleHeroes.forEach(hero => {
            if (!hero.isAlive) return;
            
            // 检查是否可以释放技能
            if (this.canUseSkill(hero, time)) {
                this.tryUseSkill(hero, time);
            }
        });
    }
    
    /**
     * 检查是否可以使用技能
     * @param {Hero} hero - 英雄对象
     * @param {number} time - 当前时间
     * @returns {boolean} 是否可以使用
     */
    canUseSkill(hero, time) {
        if (!hero.skillCooldown) return false;
        if (hero.skillCooldown === 0) return false; // 被动技能不主动释放
        
        return (time - hero.lastSkillUse) >= hero.skillCooldown;
    }
    
    /**
     * 尝试使用技能
     * @param {Hero} hero - 英雄对象
     * @param {number} time - 当前时间
     */
    tryUseSkill(hero, time) {
        // 需要有目标才能释放技能
        if (!hero.target && !this.isAOESkill(hero.skill)) return;
        
        // 更新技能使用时间
        hero.lastSkillUse = time;
        
        // 播放技能特效和执行效果
        this.executeSkill(hero);
    }
    
    /**
     * 判断是否为AOE技能
     * @param {string} skillName - 技能名称
     * @returns {boolean} 是否为AOE技能
     */
    isAOESkill(skillName) {
        const aoeSkills = ['怒吼', '青龙偃月', '无双', '过五关斩六将', '火计', '天妒', 
                           '八卦阵', '洛神', '国色', '闭月', '悲歌', '回天术', '天下无双'];
        return aoeSkills.includes(skillName);
    }
    
    /**
     * 执行技能效果
     * @param {Hero} hero - 英雄对象
     */
    executeSkill(hero) {
        // 播放技能动画
        this.playSkillAnimation(hero);
        
        // 根据技能名称执行不同的效果
        switch (hero.skill) {
            // 坦克技能
            case '怒吼':
                this.skill_Taunt(hero);
                break;
            case '铁壁':
                this.skill_IronWall(hero);
                break;
            case '青龙偃月':
                this.skill_DragonBlade(hero);
                break;
            case '七进七出':
                this.skill_Charge(hero);
                break;
            case '无双':
                this.skill_Unmatched(hero);
                break;
            case '过五关斩六将':
                this.skill_ContinuousStrike(hero);
                break;
                
            // 近战技能
            case '天义':
                this.skill_SingleBurst(hero);
                break;
            case '铁骑':
                this.skill_CavalryCharge(hero);
                break;
            case '突袭':
                this.skill_Raid(hero);
                break;
            case '天下无双':
                this.skill_AreaSlash(hero);
                break;
                
            // 射手技能
            case '连射':
                this.skill_MultiShot(hero);
                break;
            case '烈弓':
                this.skill_PowerShot(hero);
                break;
            case '结姻':
                this.skill_Buff(hero);
                break;
            case '白衣渡江':
                this.skill_Pierce(hero);
                break;
            case '火计':
                this.skill_FireArrow(hero);
                break;
            case '连弩':
                this.skill_RapidFire(hero);
                break;
                
            // 法师技能
            case '妖术':
                this.skill_Curse(hero);
                break;
            case '蛊惑':
                this.skill_Confuse(hero);
                break;
            case '离间':
                this.skill_Discord(hero);
                break;
            case '胡笳':
                this.skill_Slow(hero);
                break;
            case '鬼谋':
                this.skill_DarkMagic(hero);
                break;
            case '连环':
                this.skill_Chain(hero);
                break;
            case '天妒':
                this.skill_LargeAOE(hero);
                break;
            case '八卦阵':
                this.skill_UltimateMagic(hero);
                break;
                
            // 牧师技能
            case '医术':
                this.skill_Heal(hero);
                break;
            case '药剂':
                this.skill_HoT(hero);
                break;
            case '洛神':
                this.skill_AreaHeal(hero);
                break;
            case '国色':
                this.skill_TeamBuff(hero);
                break;
            case '天香':
                this.skill_Revive(hero);
                break;
            case '枭姬':
                this.skill_HealAndAttack(hero);
                break;
            case '闭月':
                this.skill_HealShield(hero);
                break;
            case '悲歌':
                this.skill_MassRevive(hero);
                break;
            case '回天术':
                this.skill_UltimateHeal(hero);
                break;
        }
        
        // 显示技能名称
        this.showSkillName(hero);
    }
    
    /**
     * 播放技能动画
     * @param {Hero} hero - 英雄对象
     */
    playSkillAnimation(hero) {
        // 放大闪光效果
        this.scene.tweens.add({
            targets: hero.container,
            scaleX: 1.3,
            scaleY: 1.3,
            duration: 200,
            yoyo: true
        });
        
        // 技能光圈
        const circle = this.scene.add.circle(
            hero.container.x,
            hero.container.y,
            10,
            this.getSkillColor(hero.class),
            0.8
        );
        
        this.scene.tweens.add({
            targets: circle,
            radius: 60,
            alpha: 0,
            duration: 500,
            onComplete: () => circle.destroy()
        });
    }
    
    /**
     * 获取技能颜色
     * @param {string} heroClass - 英雄职业
     * @returns {number} 颜色值
     */
    getSkillColor(heroClass) {
        const colorMap = {
            tank: 0x3498db,
            warrior: 0xe74c3c,
            archer: 0x2ecc71,
            mage: 0x9b59b6,
            healer: 0xf1c40f
        };
        return colorMap[heroClass] || 0xffffff;
    }
    
    /**
     * 显示技能名称
     * @param {Hero} hero - 英雄对象
     */
    showSkillName(hero) {
        const text = this.scene.add.text(
            hero.container.x,
            hero.container.y - 50,
            hero.skill,
            {
                fontSize: '14px',
                fill: '#ffff00',
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        text.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => text.destroy()
        });
    }
    
    // ==================== 技能效果实现 ====================
    
    /**
     * 嘲讽技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Taunt(hero) {
        // 对周围敌人造成少量伤害并嘲讽
        const monsters = this.getEnemiesInRange(hero, 150);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 0.5);
        });
    }
    
    /**
     * 铁壁技能
     * @param {Hero} hero - 英雄对象
     */
    skill_IronWall(hero) {
        // 临时减伤50%，持续3秒
        // 这里简化实现，直接回复一些生命值
        const before = hero.hp;
        hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * 0.2);
        const healed = Math.max(0, hero.hp - before);
        hero.updateHpBar();
        if (healed > 0) hero.showHeal(healed);
    }
    
    /**
     * 青龙偃月技能
     * @param {Hero} hero - 英雄对象
     */
    skill_DragonBlade(hero) {
        // 范围横扫
        const monsters = this.getEnemiesInRange(hero, 120);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 2);
        });
    }
    
    /**
     * 七进七出技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Charge(hero) {
        // 冲锋突刺，造成高额伤害
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 3);
        }
    }
    
    /**
     * 无双技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Unmatched(hero) {
        // 攻击多个目标
        const monsters = this.getEnemiesInRange(hero, 100);
        monsters.slice(0, 3).forEach(monster => {
            monster.takeDamage(hero.attack * 1.5);
        });
    }
    
    /**
     * 过五关斩六将技能
     * @param {Hero} hero - 英雄对象
     */
    skill_ContinuousStrike(hero) {
        // 连续斩击
        const monsters = this.getEnemiesInRange(hero, 150);
        let delay = 0;
        monsters.slice(0, 5).forEach(monster => {
            this.scene.time.delayedCall(delay, () => {
                if (monster.isAlive) {
                    monster.takeDamage(hero.attack * 1.8);
                }
            });
            delay += 200;
        });
    }
    
    /**
     * 单体爆发技能
     * @param {Hero} hero - 英雄对象
     */
    skill_SingleBurst(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 3.5);
        }
    }
    
    /**
     * 铁骑冲锋技能
     * @param {Hero} hero - 英雄对象
     */
    skill_CavalryCharge(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 2.5);
        }
    }
    
    /**
     * 突袭技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Raid(hero) {
        // 快速击杀后排，寻找血量最低的敌人
        const monsters = this.scene.monsters.filter(m => m.isAlive);
        if (monsters.length === 0) return;
        
        let weakest = monsters[0];
        monsters.forEach(m => {
            if (m.hp < weakest.hp) weakest = m;
        });
        
        weakest.takeDamage(hero.attack * 3);
    }
    
    /**
     * 范围斩杀技能
     * @param {Hero} hero - 英雄对象
     */
    skill_AreaSlash(hero) {
        const monsters = this.getEnemiesInRange(hero, 180);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 2.5);
        });
    }
    
    /**
     * 连射技能
     * @param {Hero} hero - 英雄对象
     */
    skill_MultiShot(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack);
            this.scene.time.delayedCall(200, () => {
                if (hero.target && hero.target.isAlive) {
                    hero.target.takeDamage(hero.attack);
                }
            });
        }
    }
    
    /**
     * 烈弓技能
     * @param {Hero} hero - 英雄对象
     */
    skill_PowerShot(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 3);
        }
    }
    
    /**
     * 结姻增益技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Buff(hero) {
        // 为附近友军提供短暂增益（简化为回复生命）
        const allies = this.getAlliesInRange(hero, 150);
        allies.forEach(ally => {
            const before = ally.hp;
            ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.15);
            const healed = Math.max(0, ally.hp - before);
            ally.updateHpBar();
            if (healed > 0) ally.showHeal(healed);
        });
    }
    
    /**
     * 穿透攻击技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Pierce(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 2.5);
        }
    }
    
    /**
     * 火箭技能
     * @param {Hero} hero - 英雄对象
     */
    skill_FireArrow(hero) {
        const monsters = this.getEnemiesInRange(hero, 120);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 1.5);
        });
    }
    
    /**
     * 连弩技能
     * @param {Hero} hero - 英雄对象
     */
    skill_RapidFire(hero) {
        const monsters = this.getEnemiesInRange(hero, 200);
        monsters.slice(0, 4).forEach((monster, index) => {
            this.scene.time.delayedCall(index * 150, () => {
                if (monster.isAlive) {
                    monster.takeDamage(hero.attack * 1.2);
                }
            });
        });
    }
    
    /**
     * 诅咒技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Curse(hero) {
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 2);
        }
    }
    
    /**
     * 蛊惑技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Confuse(hero) {
        const monsters = this.getEnemiesInRange(hero, 150);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 1.3);
        });
    }
    
    /**
     * 离间技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Discord(hero) {
        const monsters = this.getEnemiesInRange(hero, 180);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 1.5);
        });
    }
    
    /**
     * 减速技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Slow(hero) {
        const monsters = this.getEnemiesInRange(hero, 150);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 1.2);
        });
    }
    
    /**
     * 鬼谋技能
     * @param {Hero} hero - 英雄对象
     */
    skill_DarkMagic(hero) {
        const monsters = this.getEnemiesInRange(hero, 160);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 1.8);
        });
    }
    
    /**
     * 连环技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Chain(hero) {
        const monsters = this.getEnemiesInRange(hero, 200);
        let damage = hero.attack * 2;
        monsters.slice(0, 4).forEach((monster, index) => {
            this.scene.time.delayedCall(index * 200, () => {
                if (monster.isAlive) {
                    monster.takeDamage(damage);
                    damage *= 0.8; // 每次伤害递减
                }
            });
        });
    }
    
    /**
     * 大范围AOE技能
     * @param {Hero} hero - 英雄对象
     */
    skill_LargeAOE(hero) {
        const monsters = this.getEnemiesInRange(hero, 250);
        monsters.forEach(monster => {
            monster.takeDamage(hero.attack * 2);
        });
    }
    
    /**
     * 终极魔法技能
     * @param {Hero} hero - 英雄对象
     */
    skill_UltimateMagic(hero) {
        // 全屏伤害
        this.scene.monsters.forEach(monster => {
            if (monster.isAlive) {
                monster.takeDamage(hero.attack * 2.5);
            }
        });
    }
    
    /**
     * 治疗技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Heal(hero) {
        // 治疗血量最低的友军
        const allies = this.scene.battleHeroes.filter(h => h.isAlive);
        if (allies.length === 0) return;
        
        let lowest = allies[0];
        allies.forEach(ally => {
            if (ally.hp / ally.maxHp < lowest.hp / lowest.maxHp) {
                lowest = ally;
            }
        });
        const before = lowest.hp;
        lowest.hp = Math.min(lowest.maxHp, lowest.hp + hero.attack * 8);  // 从5倍增加到8倍
        const healed = Math.max(0, lowest.hp - before);
        lowest.updateHpBar();
        if (healed > 0) lowest.showHeal(healed);
    }
    
    /**
     * 持续治疗技能
     * @param {Hero} hero - 英雄对象
     */
    skill_HoT(hero) {
        const allies = this.getAlliesInRange(hero, 150);
        allies.forEach(ally => {
            const before = ally.hp;
            ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 3);
            const healed = Math.max(0, ally.hp - before);
            ally.updateHpBar();
            if (healed > 0) ally.showHeal(healed);
        });
    }
    
    /**
     * 范围治疗技能
     * @param {Hero} hero - 英雄对象
     */
    skill_AreaHeal(hero) {
        const allies = this.getAlliesInRange(hero, 200);
        allies.forEach(ally => {
            const before = ally.hp;
            ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 4);
            const healed = Math.max(0, ally.hp - before);
            ally.updateHpBar();
            if (healed > 0) ally.showHeal(healed);
        });
    }
    
    /**
     * 团队增益技能
     * @param {Hero} hero - 英雄对象
     */
    skill_TeamBuff(hero) {
        this.scene.battleHeroes.forEach(ally => {
            if (ally.isAlive) {
                const before = ally.hp;
                ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 3);
                const healed = Math.max(0, ally.hp - before);
                ally.updateHpBar();
                if (healed > 0) ally.showHeal(healed);
            }
        });
    }
    
    /**
     * 复活技能
     * @param {Hero} hero - 英雄对象
     */
    skill_Revive(hero) {
        // 简化实现：大量治疗
        const allies = this.scene.battleHeroes.filter(h => h.isAlive);
        if (allies.length > 0) {
            const target = allies[0];
            const before = target.hp;
            target.hp = Math.min(target.maxHp, target.hp + hero.attack * 8);
            const healed = Math.max(0, target.hp - before);
            target.updateHpBar();
            if (healed > 0) target.showHeal(healed);
        }
    }
    
    /**
     * 治疗+攻击技能
     * @param {Hero} hero - 英雄对象
     */
    skill_HealAndAttack(hero) {
        // 治疗友军
        const allies = this.getAlliesInRange(hero, 120);
        allies.forEach(ally => {
            const before = ally.hp;
            ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 3);
            const healed = Math.max(0, ally.hp - before);
            ally.updateHpBar();
            if (healed > 0) ally.showHeal(healed);
        });
        
        // 攻击敌人
        if (hero.target) {
            hero.target.takeDamage(hero.attack * 2);
        }
    }
    
    /**
     * 治疗+护盾技能
     * @param {Hero} hero - 英雄对象
     */
    skill_HealShield(hero) {
        this.scene.battleHeroes.forEach(ally => {
            if (ally.isAlive) {
                const before = ally.hp;
                ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 5);
                const healed = Math.max(0, ally.hp - before);
                ally.updateHpBar();
                if (healed > 0) ally.showHeal(healed);
            }
        });
    }
    
    /**
     * 群体复活技能
     * @param {Hero} hero - 英雄对象
     */
    skill_MassRevive(hero) {
        this.scene.battleHeroes.forEach(ally => {
            if (ally.isAlive) {
                const before = ally.hp;
                ally.hp = Math.min(ally.maxHp, ally.hp + hero.attack * 6);
                const healed = Math.max(0, ally.hp - before);
                ally.updateHpBar();
                if (healed > 0) ally.showHeal(healed);
            }
        });
    }
    
    /**
     * 终极治疗技能
     * @param {Hero} hero - 英雄对象
     */
    skill_UltimateHeal(hero) {
        this.scene.battleHeroes.forEach(ally => {
            if (ally.isAlive) {
                const before = ally.hp;
                ally.hp = ally.maxHp; // 满血
                const healed = Math.max(0, ally.hp - before);
                ally.updateHpBar();
                if (healed > 0) ally.showHeal(healed);
            }
        });
    }
    
    // ==================== 辅助方法 ====================
    
    /**
     * 获取范围内的敌人
     * @param {Hero} hero - 英雄对象
     * @param {number} range - 范围
     * @returns {Array} 敌人数组
     */
    getEnemiesInRange(hero, range) {
        return this.scene.monsters.filter(monster => {
            if (!monster.isAlive) return false;
            
            const distance = Phaser.Math.Distance.Between(
                hero.container.x,
                hero.container.y,
                monster.container.x,
                monster.container.y
            );
            
            return distance <= range;
        });
    }
    
    /**
     * 获取范围内的友军
     * @param {Hero} hero - 英雄对象
     * @param {number} range - 范围
     * @returns {Array} 友军数组
     */
    getAlliesInRange(hero, range) {
        return this.scene.battleHeroes.filter(ally => {
            if (!ally.isAlive || ally === hero) return false;
            
            const distance = Phaser.Math.Distance.Between(
                hero.container.x,
                hero.container.y,
                ally.container.x,
                ally.container.y
            );
            
            return distance <= range;
        });
    }
}

