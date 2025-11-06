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
        
        // 商店背景
        this.shopBg = this.scene.add.rectangle(
            640,
            startY + cardHeight / 2,
            1200,
            cardHeight + 40,
            GameConfig.colors.shopBg,
            0.9
        );
        
        // 按草图，不再显示“英雄池”标题
        
        // 刷新按钮位置改由 UISystem 在信息面板中创建
        
        // 创建英雄卡片槽位
        for (let i = 0; i < slots; i++) {
            const x = startX + i * (cardWidth + gap);
            const y = startY;
            
            // 卡片槽位背景
            const slotBg = this.scene.add.rectangle(
                x + cardWidth / 2,
                y + cardHeight / 2,
                cardWidth,
                cardHeight,
                0x2c3e50,
                0.8
            );
            slotBg.setStrokeStyle(2, 0x7f8c8d);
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
        const className = GameConfig.classes[heroData.class].name;
        
        // 卡片背景（使用品级颜色）
        const bg = this.scene.add.rectangle(
            width / 2,
            height / 2,
            width - 10,
            height - 10,
            rarityColor
        );
        bg.setStrokeStyle(3, 0xffffff);
        bg.setInteractive({ useHandCursor: true });
        
        // 英雄图片
        const heroImage = this.scene.add.image(
            width / 2,
            45,
            'hero_default'
        );
        heroImage.setDisplaySize(60, 60); // 设置显示大小
        heroImage.setOrigin(0.5);
        
        // 英雄名字
        const nameText = this.scene.add.text(
            width / 2,
            75,
            heroData.name,
            {
                fontSize: '13px',
                fill: '#ffffff',
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }
        );
        nameText.setOrigin(0.5);
        
        // 职业标签
        const classText = this.scene.add.text(
            width / 2,
            92,
            className,
            {
                fontSize: '10px',
                fill: '#ffdd00',
                fontFamily: 'Microsoft YaHei'
            }
        );
        classText.setOrigin(0.5);
        
        // 星级
        const starText = this.scene.add.text(
            width / 2,
            107,
            '★'.repeat(heroData.star),
            {
                fontSize: '12px',
                fill: '#ffd700'
            }
        );
        starText.setOrigin(0.5);
        
        // 属性信息
        const statsText = this.scene.add.text(
            width / 2,
            height / 2 + 35,
            `⚔️${heroData.attack}  ❤️${heroData.hp}`,
            {
                fontSize: '11px',
                fill: '#ffffff'
            }
        );
        statsText.setOrigin(0.5);
        
        // 价格标签
        const priceTag = this.scene.add.rectangle(
            width / 2,
            height - 20,
            60,
            25,
            0xf39c12
        );
        priceTag.setStrokeStyle(2, 0xffffff);
        
        const priceText = this.scene.add.text(
            width / 2,
            height - 20,
            `${heroData.cost} 💰`,
            {
                fontSize: '14px',
                fill: '#ffffff',
                fontFamily: 'Microsoft YaHei',
                fontStyle: 'bold'
            }
        );
        priceText.setOrigin(0.5);
        
        container.add([bg, heroImage, nameText, classText, starText, statsText, priceTag, priceText]);
        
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

