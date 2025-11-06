/**
 * 游戏入口文件
 * 配置和启动Phaser游戏
 */

// Phaser游戏配置
const config = {
    type: Phaser.AUTO,
    width: GameConfig.width,
    height: GameConfig.height,
    backgroundColor: '#2c3e50',
    parent: 'game-container',
    scene: [GameScene],
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        // 高DPI屏幕优化
        resolution: window.devicePixelRatio || 1
    },
    // 启用抗锯齿，让画面更清晰
    pixelArt: false,
    antialias: true,
    // 渲染配置优化
    render: {
        antialiasGL: true,
        pixelArt: false
    }
};

// 创建游戏实例
const game = new Phaser.Game(config);

// 游戏加载完成提示
window.addEventListener('load', () => {
    console.log('🎮 自走棋游戏已启动！');
    console.log('📖 使用说明：');
    console.log('  - 从英雄池购买英雄');
    console.log('  - 拖动英雄到战斗区布阵');
    console.log('  - 点击开战按钮开始战斗');
    console.log('  - 击败怪物获得奖励');
    console.log('  - 拖动英雄到回收区可以出售');
});

