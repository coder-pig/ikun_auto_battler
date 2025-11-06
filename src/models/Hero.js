/**
 * 英雄类
 * 管理英雄的属性、状态和行为
 */
class Hero {
    /**
     * 构造函数 - 创建英雄实例
     * @param {Phaser.Scene} scene - Phaser场景对象
     * @param {Object} data - 英雄数据
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    constructor(scene, data, x, y) {
        this.scene = scene;
        this.data = data;
        
        // 基础属性
        this.id = data.id;
        this.name = data.name;
        this.cost = data.cost;
        this.star = data.star;
        this.class = data.class; // 职业
        this.rarity = data.rarity; // 品级
        this.skill = data.skill; // 技能名称
        this.skillDesc = data.skillDesc; // 技能描述
        
        // 战斗属性
        this.maxHp = data.hp;
        this.hp = data.hp;
        this.attack = data.attack;
        this.attackSpeed = data.attackSpeed;
        this.range = data.range;
        
        // 状态属性
        this.isAlive = true;
        this.target = null;
        this.lastAttackTime = 0;
        this.gridPosition = null; // 所在格子位置
        this.isInBattle = false; // 是否在战斗区
        
        // 技能相关
        this.skillCooldown = 0;
        this.lastSkillUse = 0;
        
        // 创建显示对象
        this.createDisplay(x, y);
    }
    
    /**
     * 创建英雄的显示对象
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    createDisplay(x, y) {
        // 创建容器
        this.container = this.scene.add.container(x, y);
        
        // 英雄卡片背景（使用品级颜色）
        const rarityColor = GameConfig.rarity[this.rarity].color;
        this.bg = this.scene.add.rectangle(0, 0, 60, 60, rarityColor);
        this.bg.setStrokeStyle(2, 0xffffff);
        
        // 职业图标
        const classIcon = GameConfig.classes[this.class].icon;
        this.classIconText = this.scene.add.text(0, -10, classIcon, {
            fontSize: '16px'
        });
        this.classIconText.setOrigin(0.5);
        
        // 英雄名字
        this.nameText = this.scene.add.text(0, 8, this.name, {
            fontSize: '10px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        });
        this.nameText.setOrigin(0.5);
        
        // 血条背景
        this.hpBarBg = this.scene.add.rectangle(0, 25, 50, 6, 0x000000);
        this.hpBar = this.scene.add.rectangle(0, 25, 50, 6, 0x2ecc71);
        this.hpBar.setOrigin(0.5);
        
        // 星级显示
        this.starText = this.scene.add.text(0, -25, '★'.repeat(this.star), {
            fontSize: '10px',
            fill: '#ffd700'
        });
        this.starText.setOrigin(0.5);
        
        // 添加到容器
        this.container.add([this.bg, this.classIconText, this.nameText, this.hpBarBg, this.hpBar, this.starText]);
        
        // 设置交互
        this.bg.setInteractive();
        this.scene.input.setDraggable(this.bg);
        
        // 保存引用
        this.bg.hero = this;
        this.container.hero = this;
    }
    
    /**
     * 更新英雄位置
     * @param {number} x - 新的X坐标
     * @param {number} y - 新的Y坐标
     */
    setPosition(x, y) {
        this.container.x = x;
        this.container.y = y;
    }
    
    /**
     * 更新血条显示
     */
    updateHpBar() {
        const hpPercent = Math.max(0, this.hp / this.maxHp);
        this.hpBar.scaleX = hpPercent;
        
        // 根据血量改变颜色
        if (hpPercent > 0.5) {
            this.hpBar.setFillStyle(0x2ecc71);
        } else if (hpPercent > 0.25) {
            this.hpBar.setFillStyle(0xf39c12);
        } else {
            this.hpBar.setFillStyle(0xe74c3c);
        }
    }
    
    /**
     * 受到伤害
     * @param {number} damage - 伤害值
     */
    takeDamage(damage) {
        this.hp = Math.max(0, this.hp - damage);
        this.updateHpBar();
        
        // 显示伤害数字
        this.showDamage(damage);
        
        // 检查死亡
        if (this.hp <= 0) {
            this.die();
        }
    }
    
    /**
     * 显示伤害数字
     * @param {number} damage - 伤害值
     */
    showDamage(damage) {
        const damageText = this.scene.add.text(
            this.container.x,
            this.container.y - 40,
            `-${Math.floor(damage)}`,
            {
                fontSize: '16px',
                fill: '#ff0000',
                fontWeight: 'bold'
            }
        );
        damageText.setOrigin(0.5);
        
        // 伤害数字动画
        this.scene.tweens.add({
            targets: damageText,
            y: damageText.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => damageText.destroy()
        });
    }
    
    /**
     * 显示治疗数字
     * @param {number} heal - 治疗值
     */
    showHeal(heal) {
        const healText = this.scene.add.text(
            this.container.x,
            this.container.y - 40,
            `+${Math.floor(heal)}`,
            {
                fontSize: '16px',
                fill: '#00ff00',
                fontWeight: 'bold'
            }
        );
        healText.setOrigin(0.5);
        
        // 治疗数字动画
        this.scene.tweens.add({
            targets: healText,
            y: healText.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => healText.destroy()
        });
    }
    
    /**
     * 攻击目标
     * @param {Object} target - 攻击目标（英雄或怪物）
     */
    attackTarget(target) {
        if (!this.isAlive || !target.isAlive) return;
        
        const currentTime = Date.now();
        const attackCooldown = 1000 / this.attackSpeed;
        
        if (currentTime - this.lastAttackTime >= attackCooldown) {
            // 记录当前目标，便于技能系统使用
            this.target = target;
            
            // 远程职业采用弹道攻击，其余职业为近战直接伤害
            const rangedClasses = ['archer', 'mage', 'healer'];
            if (rangedClasses.includes(this.class)) {
                this.shootProjectile(target);
            } else {
                target.takeDamage(this.attack);
                // 攻击动画
                this.playAttackAnimation();
            }
            
            this.lastAttackTime = currentTime;
        }
    }
    
    /**
     * 播放攻击动画
     */
    playAttackAnimation() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 100,
            yoyo: true
        });
    }
    
    /**
     * 发射弹道（用于远程普攻）
     * @param {Object} target - 目标单位
     */
    shootProjectile(target) {
        // 使用一个小圆点作为弹道；也可替换为纹理/图片
        const colorMap = { archer: 0xffff66, mage: 0xcc99ff, healer: 0x99ffcc };
        const projColor = colorMap[this.class] || 0xffffff;
        const projectile = this.scene.add.circle(this.container.x, this.container.y, 4, projColor);
        
        // 弹道速度（像素/秒）
        const speed = 400;
        const dx = target.container.x - this.container.x;
        const dy = target.container.y - this.container.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const duration = Math.max(100, (distance / speed) * 1000);
        
        // 轻微的放大动画体现攻击动作
        this.playAttackAnimation();
        
        this.scene.tweens.add({
            targets: projectile,
            x: target.container.x,
            y: target.container.y,
            duration: duration,
            onComplete: () => {
                if (target.isAlive) {
                    target.takeDamage(this.attack);
                }
                projectile.destroy();
            }
        });
    }
    
    /**
     * 死亡处理
     */
    die() {
        this.isAlive = false;
        
        // 死亡动画
        this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            scaleX: 0.5,
            scaleY: 0.5,
            duration: 500,
            onComplete: () => {
                this.destroy();
            }
        });
    }
    
    /**
     * 重置英雄状态（新回合开始时）
     */
    reset() {
        this.hp = this.maxHp;
        this.isAlive = true;
        this.target = null;
        this.lastAttackTime = 0;
        this.updateHpBar();
        this.container.setAlpha(1);
        this.container.setScale(1);
    }
    
    /**
     * 重置英雄战斗状态但保留当前血量（新回合开始时）
     */
    resetKeepHp() {
        this.isAlive = true;
        this.target = null;
        this.lastAttackTime = 0;
        this.updateHpBar();
        this.container.setAlpha(1);
        this.container.setScale(1);
    }
    
    /**
     * 销毁英雄对象
     */
    destroy() {
        if (this.container) {
            this.container.destroy();
        }
    }
}

