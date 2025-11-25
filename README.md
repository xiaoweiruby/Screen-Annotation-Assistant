# 🖊️ Screen Annotation Assistant - 屏幕标注助手

一款功能强大的 Chrome 浏览器扩展插件，可以在任何网页上进行标注、绘图、添加文字和形状。让网页标注变得简单高效！

## 功能特性

### 🎨 多种标注工具
- **画笔工具 (Pen)**: 自由绘制任意形状
- **矩形工具 (Rectangle)**: 绘制矩形框
- **箭头工具 (Arrow)**: 绘制带箭头的指示线
- **文字工具 (Text)**: 在页面上添加文字注释

### 🌈 丰富的颜色选择
- 红色、绿色、蓝色、黄色、紫色、黑色等多种颜色可选
- 便于区分不同类型的标注

### 💾 数据持久化
- 自动保存工具和颜色设置
- 下次打开插件时自动恢复上次的设置

### 📝 文字功能增强
- 支持文字移动和缩放
- 智能光标提示
- 多行文本支持

### ⌨️ 快捷键支持
- Windows/Linux: `Ctrl + Shift + A`
- macOS: `Command + Shift + A`
- 快速切换标注模式

## 安装方法

### 开发者模式安装（适用于本地开发）

1. **克隆或下载项目**
   ```bash
   git clone <repository-url>
   cd screen-annotation-assistant
   ```

2. **打开 Chrome 浏览器**
   - 在地址栏输入 `chrome://extensions/`
   - 或通过菜单：`设置` > `扩展程序`

3. **启用开发者模式**
   - 点击页面右上角的"开发者模式"开关

4. **加载扩展程序**
   - 点击"加载已解压的扩展程序"按钮
   - 选择项目文件夹

5. **完成安装**
   - 插件图标将出现在浏览器工具栏
   - 开始使用！

## 使用方法

### 基本操作

1. **启动标注模式**
   - 点击浏览器工具栏中的插件图标
   - 在弹出窗口中选择工具和颜色
   - 点击"Start Annotation"按钮

2. **使用工具**
   - **画笔**: 按住鼠标左键并拖动进行绘制
   - **矩形**: 点击起点，拖动到终点释放
   - **箭头**: 点击起点，拖动到终点释放
   - **文字**: 点击要添加文字的位置，在弹出框中输入文字
     - 拖拽文字区域可以移动位置
     - 拖拽右下角控制点可以缩放大小

3. **退出标注模式**
   - 按 `ESC` 键退出标注模式
   - 或使用快捷键 `Ctrl/Cmd + Shift + A`

4. **清除标注**
   - 点击插件图标
   - 点击"清除所有标注"按钮

### 快捷键

| 操作 | Windows/Linux | macOS |
|------|---------------|-------|
| 切换标注模式 | Ctrl + Shift + A | Command + Shift + A |
| 退出标注模式 | ESC | ESC |

## 使用场景

### 📚 教育培训
- 在线教学时标注重点内容
- 制作教程和演示材料
- 批注学习资料

### 💼 工作协作
- 网页设计反馈和标注
- Bug 报告和问题说明
- 产品需求讨论

### 📝 个人使用
- 网页内容截图标注
- 笔记和备忘
- 资料整理

## 项目结构

```
screen-annotation-assistant/
├── manifest.json          # 插件配置文件
├── popup.html            # 弹出窗口界面
├── popup.js              # 弹出窗口逻辑
├── content.js            # 页面注入脚本（标注核心逻辑）
├── background.js         # 后台服务脚本
├── styles.css            # 样式文件
├── icons/                # 插件图标文件夹
│   ├── icon16.png        # 16x16 图标
│   ├── icon32.png        # 32x32 图标
│   ├── icon48.png        # 48x48 图标
│   └── icon128.png       # 128x128 图标
├── test-page.html        # 功能测试页面
└── README.md            # 说明文档
```

## 技术栈

- **Manifest V3**: Chrome 扩展最新规范
- **Vanilla JavaScript**: 原生 JavaScript 实现
- **Canvas API**: HTML5 画布实现绘图功能
- **Chrome Extension API**: 扩展程序接口

## 浏览器兼容性

- ✅ Google Chrome (推荐版本 88+)
- ✅ Microsoft Edge (基于 Chromium)
- ✅ Brave Browser
- ✅ 其他基于 Chromium 的浏览器

## 开发说明

### 本地开发

1. 修改代码后，在 `chrome://extensions/` 页面点击刷新按钮
2. 重新加载插件以查看更改

### 调试技巧

- **Popup 调试**: 右键点击插件图标 > "检查弹出内容"
- **Content Script 调试**: 在网页上按 F12 打开开发者工具
- **Background Script 调试**: 在 `chrome://extensions/` 页面点击"Service Worker"

## 常见问题

### Q: 为什么标注消失了？
A: 标注是临时的，刷新页面后会消失。建议在重要标注完成后及时保存。

### Q: 如何修改快捷键？
A: 访问 `chrome://extensions/shortcuts` 可以自定义快捷键。

### Q: 插件在某些网站不工作？
A: 某些网站（如 chrome:// 页面）出于安全原因不允许扩展运行。

### Q: 如何卸载插件？
A: 在 `chrome://extensions/` 页面找到插件，点击"移除"按钮。

## 未来计划

- [ ] 添加更多绘图工具（圆形、多边形等）
- [ ] 支持撤销/重做功能
- [ ] 支持标注的保存和加载
- [ ] 添加标注模板功能
- [ ] 支持导出为多种格式（PDF、JPG等）
- [ ] 添加云同步功能

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 哔哩哔哩视频地址：
[点击这里查看视频](https://www.bilibili.com/video/BV1P7U4BiED2/?spm_id_from=333.1387.homepage.video_card.click)




---

**享受标注的乐趣！** 🎉