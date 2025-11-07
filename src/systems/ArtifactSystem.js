/**
 * 神器系统
 * 管理神器的获取、显示和效果应用
 */
class ArtifactSystem {
    /**
     * 构造函数 - 创建神器系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.ownedArtifacts = []; // 已获得的神器列表
        this.artifactDisplay = null; // 神器显示容器
        
        // 创建神器显示栏
        this.createArtifactBar();
    }
    
    /**
     * 创建神器显示栏
     */
    createArtifactBar() {
        // 在右上角创建神器栏
        const x = 950;
        const y = 10;
        
        this.artifactBarTitle = this.scene.add.text(x, y, '🎁 神器', {
            fontSize: '16px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        });
        
        this.artifactDisplay = this.scene.add.container(x, y + 25);
    }
    
    /**
     * 显示神器选择界面（三选一）
     * @param {Function} callback - 选择完成后的回调函数
     */
    showArtifactSelection(callback) {
        // 随机选择3个神器
        const availableArtifacts = this.getAllArtifacts();
        const options = [];
        for (let i = 0; i < 3; i++) {
            const artifact = Phaser.Utils.Array.GetRandom(availableArtifacts);
            options.push({ ...artifact });
            // 移除已选择的，避免重复
            const index = availableArtifacts.findIndex(a => a.id === artifact.id);
            if (index > -1) availableArtifacts.splice(index, 1);
        }
        
        // 创建选择界面
        this.createSelectionUI(options, callback);
    }
    
    /**
     * 创建选择界面UI
     * @param {Array} options - 可选的三个神器
     * @param {Function} callback - 选择完成回调
     */
    createSelectionUI(options, callback) {
        // 半透明背景遮罩（使用相机中心，确保始终居中）
        const cam = this.scene.cameras.main;
        const centerX = cam.centerX;
        const centerY = cam.centerY;
        const viewW = cam.width;
        const viewH = cam.height;
        const overlay = this.scene.add.rectangle(centerX, centerY, viewW, viewH, 0x000000, 0.8);
        overlay.setDepth(1000);
        overlay.setAlpha(0);
        overlay.setInteractive();
        
        // 标题（基于中心点计算位置，避免固定坐标导致不居中）
        const title = this.scene.add.text(centerX, centerY - viewH * 0.3, '🎁 选择一个神器', {
            fontSize: '36px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        });
        title.setOrigin(0.5);
        title.setDepth(1001);
        title.setAlpha(0);
        
        // 创建三个神器卡片
        const cards = [];
        const cardWidth = 280;
        const cardHeight = 350;
        // 居中布局：按卡片总宽度与间距计算起始中心点，支持任意数量的卡片
        const gap = 40;
        const n = options.length;
        const totalWidth = n * cardWidth + (n - 1) * gap;
        const startX = centerX - totalWidth / 2 + cardWidth / 2;
        
        options.forEach((artifact, index) => {
            const x = startX + index * (cardWidth + gap);
            const y = centerY;
            
            const card = this.createArtifactCard(artifact, x, y, cardWidth, cardHeight);
            card.setDepth(1001);
            card.setAlpha(0);
            card.setScale(0.95);
            cards.push(card);
            
            // 点击选择
            card.list[0].on('pointerdown', () => {
                // 添加神器
                this.addArtifact(artifact);
                
                // 播放选择动画
                this.scene.tweens.add({
                    targets: card,
                    scaleX: 1.2,
                    scaleY: 1.2,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => {
                        // 清理UI
                        overlay.destroy();
                        title.destroy();
                        cards.forEach(c => c.destroy());
                        
                        // 回调
                        if (callback) callback();
                    }
                });
                
                // 其他卡片消失
                cards.forEach((otherCard, i) => {
                    if (i !== index) {
                        this.scene.tweens.add({
                            targets: otherCard,
                            alpha: 0,
                            duration: 300
                        });
                    }
                });
            });
        });

        // 入场动画：柔和淡入，卡片依次出现
        this.scene.tweens.add({ targets: overlay, alpha: 0.8, duration: 200 });
        this.scene.tweens.add({ targets: title, alpha: 1, duration: 250, delay: 100, ease: 'Quad.easeOut' });
        cards.forEach((c, i) => {
            this.scene.tweens.add({
                targets: c,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: 250,
                delay: 150 + i * 80,
                ease: 'Quad.easeOut'
            });
        });
    }
    
    /**
     * 创建神器卡片
     * @param {Object} artifact - 神器数据
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} width - 宽度
     * @param {number} height - 高度
     * @returns {Phaser.GameObjects.Container} 卡片容器
     */
    createArtifactCard(artifact, x, y, width, height) {
        const container = this.scene.add.container(x, y);
        
        // 卡片背景
        const bg = this.scene.add.rectangle(0, 0, width, height, 0x2c3e50);
        bg.setStrokeStyle(4, 0xffd700);
        bg.setInteractive({ useHandCursor: true });
        
        // 神器图标（优先使用图片，回退到 emoji）
        const textureKey = GameConfig.getArtifactTextureKeyByName(artifact.name);
        let icon;
        if (textureKey && this.scene.textures.exists(textureKey)) {
            // 使用图片
            icon = this.scene.add.image(0, -80, textureKey);
            icon.setDisplaySize(120, 120); // 设置显示尺寸
        } else {
            // 回退到 emoji
            icon = this.scene.add.text(0, -80, artifact.icon, {
                fontSize: '72px'
            });
        }
        icon.setOrigin(0.5);
        
        // 神器名称
        const name = this.scene.add.text(0, 0, artifact.name, {
            fontSize: '20px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold'
        });
        name.setOrigin(0.5);
        
        // 神器描述
        const desc = this.scene.add.text(0, 40, artifact.desc, {
            fontSize: '14px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei',
            align: 'center',
            wordWrap: { width: width - 40 }
        });
        desc.setOrigin(0.5);
        
        // 分类标签
        const category = this.scene.add.text(0, -130, `【${artifact.category}】`, {
            fontSize: '12px',
            fill: '#3498db',
            fontFamily: 'Microsoft YaHei'
        });
        category.setOrigin(0.5);
        
        container.add([bg, category, icon, name, desc]);
        
        // 悬停效果
        bg.on('pointerover', () => {
            this.scene.tweens.add({
                targets: container,
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 150
            });
        });
        
        bg.on('pointerout', () => {
            this.scene.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 150
            });
        });
        
        return container;
    }
    
    /**
     * 添加神器
     * @param {Object} artifact - 神器数据
     */
    addArtifact(artifact) {
        this.ownedArtifacts.push(artifact);
        
        // 应用神器效果
        this.applyArtifactEffect(artifact);
        
        // 更新神器栏显示
        this.updateArtifactDisplay();
        
        // 显示获得消息
        this.showAcquiredMessage(artifact);
    }
    
    /**
     * 应用神器效果
     * @param {Object} artifact - 神器数据
     */
    applyArtifactEffect(artifact) {
        // 这里根据神器ID应用不同的效果
        // 效果会在战斗时生效，这里只是标记
        console.log(`已获得神器：${artifact.name} - ${artifact.desc}`);
    }
    
    /**
     * 更新神器栏显示
     */
    updateArtifactDisplay() {
        // 清空现有显示
        this.artifactDisplay.removeAll(true);
        
        // 显示已拥有的神器图标
        this.ownedArtifacts.forEach((artifact, index) => {
            const x = (index % 5) * 50;
            const y = Math.floor(index / 5) * 50;
            
            // 神器图标（优先使用图片，回退到 emoji）
            const textureKey = GameConfig.getArtifactTextureKeyByName(artifact.name);
            let icon;
            if (textureKey && this.scene.textures.exists(textureKey)) {
                // 使用图片
                icon = this.scene.add.image(x, y, textureKey);
                icon.setDisplaySize(40, 40); // 设置较小的显示尺寸
            } else {
                // 回退到 emoji
                icon = this.scene.add.text(x, y, artifact.icon, { fontSize: '32px' });
            }
            icon.setOrigin(0);
            icon.setInteractive({ useHandCursor: true });
            
            // 鼠标悬停显示神器信息
            icon.on('pointerover', () => {
                this.showArtifactTooltip(artifact, icon);
            });
            
            icon.on('pointerout', () => {
                this.hideArtifactTooltip();
            });
            
            this.artifactDisplay.add(icon);
        });
    }
    
    /**
     * 显示神器提示信息
     * @param {Object} artifact - 神器数据
     * @param {Phaser.GameObjects.Text} icon - 图标对象
     */
    showArtifactTooltip(artifact, icon) {
        if (this.tooltip) return;
        
        const x = icon.x + this.artifactDisplay.x;
        const y = icon.y + this.artifactDisplay.y;
        
        this.tooltip = this.scene.add.container(x, y + 40);
        this.tooltip.setDepth(2000);
        
        const bg = this.scene.add.rectangle(0, 0, 200, 80, 0x000000, 0.9);
        bg.setStrokeStyle(2, 0xffd700);
        
        const text = this.scene.add.text(0, 0, `${artifact.name}\n${artifact.desc}`, {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Microsoft YaHei',
            align: 'center',
            wordWrap: { width: 180 }
        });
        text.setOrigin(0.5);
        
        this.tooltip.add([bg, text]);
    }
    
    /**
     * 隐藏神器提示信息
     */
    hideArtifactTooltip() {
        if (this.tooltip) {
            this.tooltip.destroy();
            this.tooltip = null;
        }
    }
    
    /**
     * 显示获得神器消息
     * @param {Object} artifact - 神器数据
     */
    showAcquiredMessage(artifact) {
        const text = this.scene.add.text(640, 300, `✨ 获得神器：${artifact.name}！`, {
            fontSize: '28px',
            fill: '#ffd700',
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 5
        });
        text.setOrigin(0.5);
        text.setDepth(1002);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 2000,
            onComplete: () => text.destroy()
        });
    }
    
    /**
     * 获取所有神器定义
     * @returns {Array} 神器数组
     */
    getAllArtifacts() {
        return [
            // 攻击类
            { id: 1, name: '虎啸龙吟', icon: '⚔️', category: '攻击', desc: '全体攻击 +15%' },
            { id: 2, name: '倚天剑', icon: '🗡️', category: '攻击', desc: '全体攻击 +30点' },
            { id: 3, name: '方天画戟', icon: '🔱', category: '攻击', desc: '全体暴击率 +20%' },
            { id: 4, name: '青龙偃月刀', icon: '🪓', category: '攻击', desc: '全体攻击范围 +1' },
            { id: 5, name: '七星刀', icon: '🔪', category: '攻击', desc: '随机一个英雄攻击翻倍' },
            
            // 防御类
            { id: 6, name: '铁壁铜墙', icon: '🛡️', category: '防御', desc: '全体防御 +30点' },
            { id: 7, name: '八卦阵', icon: '☯️', category: '防御', desc: '全体减伤 +15%' },
            { id: 8, name: '仁王盾', icon: '🔰', category: '防御', desc: '前排英雄生命 +30%' },
            { id: 9, name: '护心镜', icon: '💎', category: '防御', desc: '首次致命伤免疫' },
            { id: 10, name: '金蝉脱壳', icon: '🦗', category: '防御', desc: '死亡30%几率复活' },
            
            // 攻速类
            { id: 11, name: '疾风步', icon: '💨', category: '攻速', desc: '全体攻速 +20%' },
            { id: 12, name: '连击', icon: '👊', category: '攻速', desc: '25%几率额外攻击' },
            { id: 13, name: '迅雷', icon: '⚡', category: '攻速', desc: '战斗开始立即施放技能' },
            
            // 恢复类
            { id: 14, name: '回春术', icon: '🌿', category: '恢复', desc: '全体每秒回复1%生命' },
            { id: 15, name: '嗜血', icon: '🩸', category: '恢复', desc: '击杀回复5%生命' },
            { id: 16, name: '华佗医书', icon: '📖', category: '恢复', desc: '牧师治疗量 +50%' },
            { id: 17, name: '生生不息', icon: '♻️', category: '恢复', desc: '战斗开始回满血' },
            
            // 经济类
            { id: 18, name: '摇钱树', icon: '🌳', category: '经济', desc: '每回合额外 +3金' },
            { id: 19, name: '聚宝盆', icon: '🏺', category: '经济', desc: '利息上限 +3金' },
            { id: 20, name: '点石成金', icon: '💰', category: '经济', desc: '击杀怪物金币 +50%' },
            
            // 特殊类
            { id: 21, name: '三顾茅庐', icon: '🏠', category: '特殊', desc: '橙色英雄概率 +5%' },
            { id: 22, name: '桃园结义', icon: '🍑', category: '特殊', desc: '同职业≥3时 +10%属性' },
            { id: 23, name: '空城计', icon: '🏯', category: '特殊', desc: '英雄≤5个时 +25%属性' },
            { id: 24, name: '火烧连营', icon: '🔥', category: '特殊', desc: '击杀对周围造成50%伤害' },
            { id: 25, name: '草船借箭', icon: '🏹', category: '特殊', desc: '远程攻击30%反弹' },
            { id: 26, name: '借东风', icon: '🌊', category: '特殊', desc: '法师技能伤害 +40%' },
            { id: 27, name: '单骑救主', icon: '🐎', category: '特殊', desc: '只剩1英雄时 +100%属性' },
            { id: 28, name: '奇袭', icon: '🗡️', category: '特殊', desc: '战斗开始击杀一个小怪' },
            { id: 29, name: '天命', icon: '✨', category: '特殊', desc: '每回合10%获得免费英雄' },
            { id: 30, name: '无双乱舞', icon: '💫', category: '特殊', desc: '技能冷却 -20%' }
        ];
    }
    
    /**
     * 检查是否应该触发神器选择（Boss关卡后）
     * @returns {boolean} 是否触发
     */
    shouldTriggerSelection() {
        const round = this.scene.gameState.round;
        return [5, 10, 15, 20, 25, 30].includes(round);
    }
}

