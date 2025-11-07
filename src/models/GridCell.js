/**
 * 网格单元格类
 * 管理战斗区和备战区的格子
 */
class GridCell {
    /**
     * 构造函数 - 创建格子实例
     * @param {Phaser.Scene} scene - Phaser场景对象
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {number} size - 格子大小
     * @param {number} row - 行索引
     * @param {number} col - 列索引
     * @param {string} type - 格子类型（'battle' 或 'prep'）
     */
    constructor(scene, x, y, size, row, col, type = 'battle') {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.size = size;
        this.row = row;
        this.col = col;
        this.type = type;
        this.occupied = null; // 当前占据此格子的单位（英雄或怪物）
        
        // 创建显示对象
        this.createDisplay();
    }
    
    /**
     * 创建格子的显示对象
     */
    createDisplay() {
        // 格子背景（备战区使用棕色调，与背景协调）
        const color = this.type === 'battle' ? 0x34495e : GameConfig.colors.prepArea;
        this.bg = this.scene.add.rectangle(
            this.x,
            this.y,
            this.size,
            this.size,
            color,
            0.7 // 降低透明度，让背景图更透
        );
        this.bg.setStrokeStyle(2, GameConfig.colors.border, 0.5); // 使用配置的边框颜色，更淡
        // 维持默认层级（0），可见性正常；英雄容器自身在更高层，拖拽不受影响
        this.bg.setDepth(0);
        
        // 格子坐标文本（仅战斗区/调试使用；备战区不显示数字）
        if (this.type === 'battle') {
            this.coordText = this.scene.add.text(
                this.x - this.size / 2 + 5,
                this.y - this.size / 2 + 5,
                `${this.row},${this.col}`,
                {
                    fontSize: '10px',
                    fill: '#7f8c8d'
                }
            );
        }
        
        // 设置交互（作为放置目标）
        this.bg.setInteractive();
        this.bg.gridCell = this;
    }
    
    /**
     * 检查格子是否为空
     * @returns {boolean} 是否为空
     */
    isEmpty() {
        return !this.occupied;
    }
    
    /**
     * 占据格子
     * @param {Object} unit - 占据的单位（英雄或怪物）
     */
    occupy(unit) {
        this.occupied = unit;
        unit.gridPosition = this;
        this.updateDisplay();
    }
    
    /**
     * 清空格子
     */
    clear() {
        if (this.occupied) {
            this.occupied.gridPosition = null;
            this.occupied = null;
        }
        this.updateDisplay();
    }
    
    /**
     * 更新格子显示状态
     */
    updateDisplay() {
        if (this.occupied) {
            this.bg.setStrokeStyle(2, 0x27ae60);
        } else {
            this.bg.setStrokeStyle(2, 0x7f8c8d);
        }
    }
    
    /**
     * 高亮格子（拖拽时）
     */
    highlight() {
        this.bg.setStrokeStyle(3, 0xf39c12);
        this.scene.tweens.add({
            targets: this.bg,
            alpha: 1,
            duration: 200
        });
    }
    
    /**
     * 取消高亮
     */
    unhighlight() {
        this.updateDisplay();
        this.scene.tweens.add({
            targets: this.bg,
            alpha: 0.8,
            duration: 200
        });
    }
    
    /**
     * 获取格子中心坐标
     * @returns {Object} {x, y} 坐标对象
     */
    getCenter() {
        return { x: this.x, y: this.y };
    }
    
    /**
     * 销毁格子对象
     */
    destroy() {
        if (this.bg) this.bg.destroy();
        if (this.coordText) this.coordText.destroy();
    }
}

