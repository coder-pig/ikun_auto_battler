# 下载 Phaser 到本地

如果 CDN 加载失败，可以手动下载 Phaser：

## 方法一：使用 npm
```bash
npm install phaser@3.60.0
```

然后修改 `index.html` 中的引用：
```html
<script src="node_modules/phaser/dist/phaser.min.js"></script>
```

## 方法二：直接下载
1. 访问：https://phaser.io/download/stable
2. 下载 phaser.min.js
3. 放到项目根目录的 `libs/` 文件夹
4. 修改 index.html：
```html
<script src="libs/phaser.min.js"></script>
```

