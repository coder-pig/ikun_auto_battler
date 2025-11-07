/**
 * 怪物类
 * 管理怪物的属性、状态和行为
 */
class Monster {
    /**
     * 构造函数 - 创建怪物实例
     * @param {Phaser.Scene} scene - Phaser场景对象
     * @param {Object} data - 怪物数据
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    constructor(scene, data, x, y) {
        this.scene = scene;
        this.data = data;
        
        // 基础属性
        this.id = data.id;
        this.name = data.name;
        
        // 战斗属性
        this.maxHp = data.hp;
        this.hp = data.hp;
        this.attack = data.attack;
        this.attackSpeed = data.attackSpeed;
        
        // 奖励
        this.gold = data.gold;
        this.exp = data.exp;
        
        // 状态
        this.isAlive = true;
        this.target = null;
        this.lastAttackTime = 0;
        this.gridPosition = null;
        
        // 创建显示对象
        this.createDisplay(x, y);
    }
    
    /**
     * 创建怪物的显示对象
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    createDisplay(x, y) {
        // 创建容器
        this.container = this.scene.add.container(x, y);
        
        // 怪物名字（按需求不显示）
        this.nameText = this.scene.add.text(0, 0, this.name, {
            fontSize: '10px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei'
        });
        this.nameText.setOrigin(0.5);
        this.nameText.setVisible(false);
        
        // 血条背景
        this.hpBarBg = this.scene.add.rectangle(0, 25, 50, 6, 0x000000);
        this.hpBar = this.scene.add.rectangle(0, 25, 50, 6, 0xff0000);
        this.hpBar.setOrigin(0.5);
        
        // 使用怪物贴图（若存在）；否则回退到圆形+emoji
        const texKey = GameConfig.getMonsterTextureKeyByName ? GameConfig.getMonsterTextureKeyByName(this.name) : null;
        const hasTexture = texKey && this.scene.textures && this.scene.textures.exists(texKey);
        if (hasTexture) {
            // 使用美术贴图
            this.sprite = this.scene.add.image(0, 0, texKey);
            this.sprite.setOrigin(0.5);
            this.sprite.setDisplaySize(60, 60);
            this.container.add([this.sprite, this.hpBarBg, this.hpBar]);
        } else {
            // 回退：圆形+emoji
            this.body = this.scene.add.circle(0, 0, 30, this.data.color);
            this.body.setStrokeStyle(3, 0xff0000);
            this.icon = this.scene.add.text(0, -5, '👾', { fontSize: '24px' });
            this.icon.setOrigin(0.5);
            this.container.add([this.body, this.icon, this.hpBarBg, this.hpBar]);
        }
        
        // 保存引用
        this.container.monster = this;
    }
    
    /**
     * 更新怪物位置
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
     * 攻击目标
     * @param {Hero} target - 攻击目标（英雄）
     */
    attackTarget(target) {
        if (!this.isAlive || !target.isAlive) return;
        
        const currentTime = Date.now();
        const attackCooldown = 1000 / this.attackSpeed;
        
        if (currentTime - this.lastAttackTime >= attackCooldown) {
            target.takeDamage(this.attack);
            this.lastAttackTime = currentTime;
            
            // 攻击动画
            this.playAttackAnimation();
        }
    }
    
    /**
     * 播放攻击动画
     */
    playAttackAnimation() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.3,
            scaleY: 1.3,
            duration: 150,
            yoyo: true
        });
    }
    
    /**
     * 死亡处理
     */
    die() {
        this.isAlive = false;
        
        // 播放死亡动画
        this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            scaleX: 0,
            scaleY: 0,
            rotation: Math.PI * 2,
            duration: 800,
            onComplete: () => {
                // 给予奖励
                const state = this.scene.gameState;
                state.gold += this.gold;
                // 满级后不再累计经验
                const maxLevel = GameConfig.economy.expPerLevel.length;
                if (state.level < maxLevel) {
                    state.exp += this.exp;
                } else {
                    state.exp = 0;
                }
                this.scene.uiSystem.updateUI();
                
                // 销毁对象
                this.destroy();
            }
        });
    }
    
    /**
     * 销毁怪物对象
     */
    destroy() {
        if (this.container) {
            this.container.destroy();
        }
    }
}

