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
        // 放大命中区域，提升长按拖拽易用性（不改变视觉）
        // 命中尺寸支持配置：GameConfig.ui.dragHitSize；默认 110
        const hitSize = (GameConfig.ui && GameConfig.ui.dragHitSize) ? GameConfig.ui.dragHitSize : 110; // 命中区域边长（像素）
        // 使用一个透明矩形作为命中与拖拽手柄，避免容器命中区域在不同平台/坐标系下出现偏移
        this.hitBox = this.scene.add.rectangle(0, 0, hitSize, hitSize, 0x000000, 0);
        this.hitBox.setOrigin(0.5);
        this.hitBox.setInteractive({ useHandCursor: true });
        // 默认置于格子之上，防止被格子命中区域遮挡导致右侧无法拖拽
        this.container.setDepth(10);
        
        // 英雄卡片背景（使用品级颜色）
        const rarityColor = GameConfig.rarity[this.rarity].color;
        this.bg = this.scene.add.rectangle(0, 0, 60, 60, rarityColor);
        this.bg.setStrokeStyle(2, 0xffffff);
        
        // 英雄图片（按名称映射到具体贴图，缺省回退到 hero_default）
        const texKey = (GameConfig.getHeroTextureKeyByName && typeof GameConfig.getHeroTextureKeyByName === 'function')
            ? GameConfig.getHeroTextureKeyByName(this.name)
            : 'hero_default';
        this.heroImage = this.scene.add.image(0, 0, texKey);
        // 使用可配置的头像显示尺寸，提高清晰度
        const imgSize = (GameConfig.ui && GameConfig.ui.heroImageSize) ? GameConfig.ui.heroImageSize : 56;
        this.heroImage.setDisplaySize(imgSize, imgSize);
        this.heroImage.setOrigin(0.5);
        
        // 血条背景
        this.hpBarBg = this.scene.add.rectangle(0, 25, 50, 6, 0x000000);
        this.hpBar = this.scene.add.rectangle(0, 25, 50, 6, 0x2ecc71);
        this.hpBar.setOrigin(0.5);
        
        // 星级显示（头像上方居中：深色圆角底 + 金色星星）
        const starPadding = 2;
        this.starText = this.scene.add.text(0, -28, '★'.repeat(this.star), {
            fontSize: '10px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei'
        });
        this.starText.setOrigin(0.5, 1);
        this.starText.setStroke('#000000', 2);
        this.starText.setShadow(0, 0, '#000000', 3, true, true);
        // 底板根据文字尺寸动态绘制（底对齐到文字）
        const starBgW = this.starText.width + starPadding * 2;
        const starBgH = this.starText.height + starPadding * 2;
        const starBg = this.scene.add.graphics();
        starBg.fillStyle(0x1f2a44, 0.7);
        starBg.fillRoundedRect(-starBgW / 2, -28 - starBgH + starPadding, starBgW, starBgH, 4);
        
        // 添加到容器（将透明命中矩形放到最底层）
        this.container.add([this.hitBox, this.bg, this.heroImage, starBg, this.starText, this.hpBarBg, this.hpBar]);
        
        // 设置交互：使用透明命中矩形作为可拖拽对象
        this.scene.input.setDraggable(this.hitBox);
        
        // 保存引用（拖拽事件里通过 gameObject.hero 取回 Hero 实例）
        this.hitBox.hero = this;
    }
    
    /**
     * 设置卡片背景可见性（战斗区隐藏，备战区显示）
     * @param {boolean} visible - 是否可见
     */
    setCardBackgroundVisible(visible) {
        if (this.bg) {
            this.bg.setVisible(visible);
        }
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
                // 近战视觉效果
                this.playMeleeEffect(target);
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
        const colorMap = { archer: 0x00ff66, mage: 0xbf00ff, healer: 0x00ffcc };
        const radiusMap = { archer: 6, mage: 6, healer: 5 };
        const projColor = colorMap[this.class] || 0xffffff;
        const projRadius = radiusMap[this.class] || 6;
        const projectile = this.scene.add.circle(this.container.x, this.container.y, projRadius, projColor);
        projectile.setStrokeStyle(3, 0x000000, 0.9);
        projectile.setBlendMode(Phaser.BlendModes.ADD);
        projectile.setDepth(1000);
        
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
            onUpdate: (tween, targetObj) => {
                // 尾迹：投射物移动时留下短暂发光点
                const tx = targetObj.x;
                const ty = targetObj.y;
                this.spawnProjectileTrailDot(tx, ty, projColor);
            },
            onComplete: () => {
                if (target.isAlive) {
                    target.takeDamage(this.attack);
                }
                // 命中闪光
                this.playImpactFlash(target, projColor);
                projectile.destroy();
            }
        });
    }

    /**
     * 生成远程弹道尾迹点
     * @param {number} x - X 坐标
     * @param {number} y - Y 坐标
     * @param {number} color - 颜色
     */
    spawnProjectileTrailDot(x, y, color) {
        const dot = this.scene.add.circle(x, y, 3, color, 0.9);
        dot.setBlendMode(Phaser.BlendModes.ADD);
        dot.setDepth(999);
        this.scene.tweens.add({
            targets: dot,
            alpha: 0,
            scaleX: 1.8,
            scaleY: 1.8,
            duration: 180,
            onComplete: () => dot.destroy()
        });
    }

    /**
     * 远程命中闪光效果
     * @param {Object} target - 目标单位
     * @param {number} color - 颜色
     */
    playImpactFlash(target, color) {
        const ring = this.scene.add.circle(target.container.x, target.container.y, 6, color, 0.15);
        ring.setStrokeStyle(3, color, 1);
        ring.setBlendMode(Phaser.BlendModes.ADD);
        ring.setDepth(1001);
        this.scene.tweens.add({
            targets: ring,
            radius: 22,
            alpha: 0,
            duration: 160,
            onComplete: () => ring.destroy()
        });
    }

    /**
     * 播放近战攻击视觉效果（斩击光带 + 击中火花 + 震屏与轻击退）
     * @param {Object} target - 目标单位
     */
    playMeleeEffect(target) {
        if (!target || !target.container) return;
        
        // 颜色根据职业大类简单映射
        const meleeColor = (this.class === 'warrior' || this.class === 'tank') ? 0xffcc33 : 0xff6666;
        
        // 斩击光带（细长矩形，沿攻击方向旋转）
        const angle = Math.atan2(target.container.y - this.container.y, target.container.x - this.container.x);
        const dist = Math.max(24, Math.min(80, Phaser.Math.Distance.Between(this.container.x, this.container.y, target.container.x, target.container.y)));
        const midX = (this.container.x + target.container.x) / 2;
        const midY = (this.container.y + target.container.y) / 2;
        const slash = this.scene.add.rectangle(midX, midY, dist, 8, meleeColor, 0.9);
        slash.setRotation(angle);
        slash.setBlendMode(Phaser.BlendModes.ADD);
        slash.setDepth(1000);
        this.scene.tweens.add({
            targets: slash,
            alpha: 0,
            scaleY: 0.2,
            duration: 120,
            onComplete: () => slash.destroy()
        });
        
        // 击中火花
        const spark = this.scene.add.circle(target.container.x, target.container.y, 5, meleeColor, 1);
        spark.setStrokeStyle(2, 0x000000, 0.8);
        spark.setBlendMode(Phaser.BlendModes.ADD);
        spark.setDepth(1001);
        this.scene.tweens.add({
            targets: spark,
            alpha: 0,
            scaleX: 1.6,
            scaleY: 1.6,
            duration: 160,
            onComplete: () => spark.destroy()
        });
        
        // 轻微震屏
        if (this.scene.cameras && this.scene.cameras.main) {
            this.scene.cameras.main.shake(80, 0.002);
        }
        
        // 轻击退（沿攻击方向位移后回弹）
        const knockbackDist = 10;
        const kbX = target.container.x + Math.cos(angle) * knockbackDist;
        const kbY = target.container.y + Math.sin(angle) * knockbackDist;
        this.scene.tweens.add({
            targets: target.container,
            x: kbX,
            y: kbY,
            duration: 80,
            yoyo: true,
            ease: 'Quad.easeOut'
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

