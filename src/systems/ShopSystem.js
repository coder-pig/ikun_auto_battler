/**
 * 商店系统
 * 管理英雄池、购买英雄、刷新商店等功能
 */
class ShopSystem {
    /**
     * 构造函数 - 创建商店系统
     * @param {Phaser.Scene} scene - Phaser场景对象
     */
    constructor(scene) {
        this.scene = scene;
        this.config = GameConfig.shop;
        this.currentHeroes = []; // 当前商店的英雄
        this.heroCards = []; // 英雄卡片显示对象
        
        this.init();
    }
    
    /**
     * 初始化商店
     */
    init() {
        this.createShopUI();
        this.refreshShop();
    }
    
    /**
     * 创建商店UI
     */
    createShopUI() {
        const { startX, startY, cardWidth, cardHeight, gap, slots } = this.config;
        
        // 商店背景（使用半透明深棕色，融入背景）
        this.shopBg = this.scene.add.rectangle(
            640,
            startY + cardHeight / 2,
            1200,
            cardHeight + 40,
            GameConfig.colors.shopBg,
            0.85 // 降低透明度，让背景图更透
        );
        
        // 按草图，不再显示“英雄池”标题
        
        // 刷新按钮位置改由 UISystem 在信息面板中创建
        
        // 创建英雄卡片槽位
        for (let i = 0; i < slots; i++) {
            const x = startX + i * (cardWidth + gap);
            const y = startY;
            
            // 卡片槽位背景（使用棕色调）
            const slotBg = this.scene.add.rectangle(
                x + cardWidth / 2,
                y + cardHeight / 2,
                cardWidth,
                cardHeight,
                0x4a4035, // 深棕色
                0.75 // 更透明
            );
            slotBg.setStrokeStyle(2, GameConfig.colors.border, 0.6); // 使用配置的边框颜色
        }
    }
    
    /**
     * 创建刷新按钮
     */
    createRefreshButton() {
        const buttonX = 1100;
        const buttonY = this.config.startY - 30;
        
        // 按钮背景
        this.refreshBtn = this.scene.add.rectangle(
            buttonX,
            buttonY,
            100,
            35,
            0x3498db
        );
        this.refreshBtn.setStrokeStyle(2, 0xffffff);
        this.refreshBtn.setInteractive({ useHandCursor: true });
        
        // 按钮文字
        this.refreshBtnText = this.scene.add.text(
            buttonX,
            buttonY,
            `刷新 (${this.config.refreshCost}💰)`,
            {
                fontSize: '14px',
                fill: '#ffffff',
                fontFamily: 'Microsoft YaHei'
            }
        );
        this.refreshBtnText.setOrigin(0.5);
        
        // 点击事件
        this.refreshBtn.on('pointerdown', () => this.onRefreshClick());
        
        // 悬停效果
        this.refreshBtn.on('pointerover', () => {
            this.refreshBtn.setFillStyle(0x2980b9);
        });
        this.refreshBtn.on('pointerout', () => {
            this.refreshBtn.setFillStyle(0x3498db);
        });
    }
    
    /**
     * 刷新商店
     */
    refreshShop() {
        // 清除旧的英雄卡片
        this.clearShop();
        
        // 随机生成新的英雄（根据品级概率）
        this.currentHeroes = [];
        for (let i = 0; i < this.config.slots; i++) {
            const hero = this.getRandomHeroByRarity();
            this.currentHeroes.push({ ...hero });
        }
        
        // 创建英雄卡片
        this.createHeroCards();
    }
    
    /**
     * 根据玩家等级和品级概率随机获取英雄
     * @returns {Object} 英雄数据
     */
    getRandomHeroByRarity() {
        const level = this.scene.gameState.level;
        const probConfig = GameConfig.rarityProbability[level] || GameConfig.rarityProbability[10];
        
        // 生成随机数（0-100）
        const rand = Math.random() * 100;
        
        // 根据概率确定品级
        let rarity = 'white';
        let cumulative = 0;
        
        for (const [key, value] of Object.entries(probConfig)) {
            cumulative += value;
            if (rand < cumulative) {
                rarity = key;
                break;
            }
        }
        
        // 从对应品级的英雄池中随机选择
        const heroesOfRarity = GameConfig.heroes.filter(h => h.rarity === rarity);
        return Phaser.Utils.Array.GetRandom(heroesOfRarity);
    }
    
    /**
     * 创建英雄卡片
     */
    createHeroCards() {
        const { startX, startY, cardWidth, cardHeight, gap } = this.config;
        
        this.currentHeroes.forEach((heroData, index) => {
            const x = startX + index * (cardWidth + gap);
            const y = startY;
            
            const card = this.createHeroCard(heroData, x, y, cardWidth, cardHeight);
            this.heroCards.push(card);
        });
    }
    
    /**
     * 创建单个英雄卡片
     * @param {Object} heroData - 英雄数据
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} width - 卡片宽度
     * @param {number} height - 卡片高度
     * @returns {Object} 卡片对象
     */
    createHeroCard(heroData, x, y, width, height) {
        const container = this.scene.add.container(x, y);
        
        // 获取品级颜色和职业图标
        const rarityColor = GameConfig.rarity[heroData.rarity].color;
        const classIcon = GameConfig.classes[heroData.class].icon;
        // 文本颜色：白色品质用深色，其它品质用白色，保证对比度
        const textColorHex = (heroData.rarity === 'white') ? '#333333' : '#ffffff';
        
        // 卡片主背景（灰白色，圆角，无边框）
        const bgGraphics = this.scene.add.graphics();
        bgGraphics.fillStyle(0xE8E8E8, 1);
        bgGraphics.fillRoundedRect(0, 0, width, height, 8);

        // 使用圆角遮罩裁剪整个卡片，避免顶部小白角，并保证四角统一圆角
        const clipGraphics = this.scene.add.graphics();
        clipGraphics.fillStyle(0xffffff, 1);
        clipGraphics.fillRoundedRect(0, 0, width, height, 8);
        // 遮罩坐标与容器保持一致
        clipGraphics.setPosition(x, y);
        const cardMask = clipGraphics.createGeometryMask();
        container.setMask(cardMask);
        clipGraphics.setVisible(false);
        // 容器销毁时同步清理遮罩图形
        container.on('destroy', () => clipGraphics.destroy());
        
        // 创建交互区域（使用透明矩形）
        const bg = this.scene.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0xE8E8E8,
            0
        );
        bg.setInteractive({ useHandCursor: true });
        
        // === 职业图标（左上角，无背景，增加内边距避免被裁切） ===
        const classIconText = this.scene.add.text(
            6,
            6,
            classIcon,
            {
                fontSize: '18px',
                fontFamily: 'Microsoft YaHei',
                padding: { top: 4, left: 3, right: 3, bottom: 2 }
            }
        );
        classIconText.setOrigin(0, 0);
        
        // === 帧布局结构：英雄图片层（在职业图标下方） ===
        const imageAreaHeight = height - 30;
        // 英雄卡片图片（依据英雄名称映射贴图）
        const cardTexKey = (GameConfig.getHeroTextureKeyByName && typeof GameConfig.getHeroTextureKeyByName === 'function')
            ? GameConfig.getHeroTextureKeyByName(heroData.name)
            : 'hero_default';
        const heroImage = this.scene.add.image(
            width / 2,
            imageAreaHeight / 2,
            cardTexKey
        );
        // 图片占满整个上部区域
        heroImage.setDisplaySize(width - 10, imageAreaHeight - 10);
        heroImage.setOrigin(0.5);
        
        // 底部信息栏背景（圆角矩形，使用品质颜色，左右占满）
        const bottomBgGraphics = this.scene.add.graphics();
        bottomBgGraphics.fillStyle(rarityColor, 1);
        // 恢复底部信息栏为四角圆角，外层由遮罩保证不溢出卡片圆角
        bottomBgGraphics.fillRoundedRect(0, height - 30, width, 30, 6);
        
        // 英雄名字（左侧，加粗）
        const nameText = this.scene.add.text(
            12,
            height - 15,
            heroData.name,
            {
                fontSize: '12px',
                fill: textColorHex,
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }
        );
        nameText.setOrigin(0, 0.5);
        
        // 费用显示（右下角，去掉背景，图标与数字同一行）
        const costText = this.scene.add.text(
            width - 10,
            height - 15,
            `💰 ${heroData.cost}`,
            {
                fontSize: '12px',
                fill: textColorHex,
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }
        );
        // 右对齐到卡片内边距
        costText.setOrigin(1, 0.5);
        
        // 按照帧布局顺序添加：背景 -> 英雄图片 -> 职业图标背景 -> 职业图标 -> 底部信息栏
        container.add([bgGraphics, bg, heroImage, bottomBgGraphics, nameText, costText, classIconText]);
        
        // 点击购买
        bg.on('pointerdown', () => this.buyHero(heroData, container));
        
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
        
        // 保存数据引用
        container.heroData = heroData;
        
        return container;
    }
    
    /**
     * 购买英雄
     * @param {Object} heroData - 英雄数据
     * @param {Phaser.GameObjects.Container} cardContainer - 卡片容器
     */
    buyHero(heroData, cardContainer) {
        const gameState = this.scene.gameState;
        
        // 检查金币是否足够
        if (gameState.gold < heroData.cost) {
            this.showMessage('金币不足！', 0xff0000);
            return;
        }
        
        // 检查备战区是否有空位
        const emptyCell = this.scene.prepCells.find(cell => cell.isEmpty());
        if (!emptyCell) {
            this.showMessage('备战区已满！', 0xff0000);
            return;
        }
        
        // 扣除金币
        gameState.gold -= heroData.cost;
        this.scene.uiSystem.updateUI();
        
        // 在备战区创建英雄
        const { x, y } = emptyCell.getCenter();
        const hero = new Hero(this.scene, heroData, x, y);
        emptyCell.occupy(hero);
        this.scene.prepHeroes.push(hero);

        // 处于准备阶段时，为新英雄开启待机缩放动画
        if (this.scene.gameState.phase === 'prep' && typeof this.scene.startPrepIdleForHero === 'function') {
            this.scene.startPrepIdleForHero(hero);
        }
        
        // 移除卡片（已购买）
        this.scene.tweens.add({
            targets: cardContainer,
            alpha: 0,
            scaleX: 0.5,
            scaleY: 0.5,
            duration: 300,
            onComplete: () => {
                cardContainer.destroy();
                // 从数组中移除
                const index = this.heroCards.indexOf(cardContainer);
                if (index > -1) {
                    this.heroCards.splice(index, 1);
                }
            }
        });
        
        this.showMessage('购买成功！', 0x2ecc71);
        
        // 检查是否可以合成
        if (this.scene.mergeSystem) {
            setTimeout(() => {
                this.scene.mergeSystem.checkAndMerge();
            }, 400);
        }
    }
    
    /**
     * 刷新按钮点击事件
     */
    onRefreshClick() {
        const gameState = this.scene.gameState;
        
        // 检查金币
        if (gameState.gold < this.config.refreshCost) {
            this.showMessage('金币不足！', 0xff0000);
            return;
        }
        
        // 扣除金币
        gameState.gold -= this.config.refreshCost;
        this.scene.uiSystem.updateUI();
        
        // 刷新商店
        this.refreshShop();
        this.showMessage('商店已刷新！', 0x3498db);
    }
    
    /**
     * 清除商店中的所有卡片
     */
    clearShop() {
        this.heroCards.forEach(card => card.destroy());
        this.heroCards = [];
    }
    
    /**
     * 显示消息提示
     * @param {string} message - 消息内容
     * @param {number} color - 消息颜色
     */
    showMessage(message, color) {
        const text = this.scene.add.text(640, 200, message, {
            fontSize: '24px',
            fill: `#${color.toString(16).padStart(6, '0')}`,
            fontFamily: 'Microsoft YaHei',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        });
        text.setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 1500,
            onComplete: () => text.destroy()
        });
    }
    
    /**
     * 禁用商店（战斗阶段）
     */
    disable() {
        this.heroCards.forEach(card => {
            card.list.forEach(obj => {
                if (obj.input) {
                    obj.disableInteractive();
                }
            });
        });
        if (this.refreshBtn) {
            this.refreshBtn.disableInteractive();
        }
        this.shopBg.setAlpha(0.5);
    }
    
    /**
     * 启用商店（准备阶段）
     */
    enable() {
        this.heroCards.forEach(card => {
            card.list.forEach(obj => {
                if (obj.input) {
                    obj.setInteractive({ useHandCursor: true });
                }
            });
        });
        if (this.refreshBtn) {
            this.refreshBtn.setInteractive({ useHandCursor: true });
        }
        this.shopBg.setAlpha(0.9);
    }
}

