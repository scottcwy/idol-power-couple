# Idol · Power Couple

用 Remotion 重建的 2.60 秒竖屏卡片动画。主卡从画面底部升起，三行俄文逐渐清晰，随后卡片逆时针倾斜并加速移出。合成 ID 为 `PowerCouple`，尺寸为 720 × 1280，25 fps，共 65 帧，带立体声音轨。[参考片段](https://motionface.cc/?recording=4cd33198-04ab-4e7b-80f7-ede5411dcd4f)

## 预览和渲染

使用 Node.js 22 和 pnpm 9.15.9。在项目根目录运行以下命令。

```sh
npm install --global pnpm@9.15.9
pnpm install --frozen-lockfile
pnpm studio
```

完整 MP4 和第 32 帧的静帧分别输出到 `out/power-couple.mp4` 和 `out/still.png`。

```sh
pnpm render
pnpm still
```

## 修改动画

- `src/index.jsx` 注册合成，加载字型、卡片图集和音频。通过合成参数 `lines` 修改主卡文案，每个数组元素对应一行。
- `src/motion.js` 记录主卡四角和后景位移的关键帧。第 0–9 帧快速入场，第 10–54 帧减速并旋转，第 55–64 帧加速上移。每个坐标单位对应两个输出像素。
- `src/scene.js` 绘制酒红到珊瑚色的背景、带弧度的纸面、边缘反光和酒红色文字。快速运动时，字迹按快门跨度沿运动方向分次绘制。
- `src/paper-field.js` 控制后景每组纸片的位置、比例、转角和虚焦。较大的卡面由代码绘制，花纹和部分远景细节使用从参考片段分离的静态纸片图集。
- `public/` 包含纸片图集、参考片段的短音轨和本地 Montserrat SemiBold 字体。字体许可见 [FONT-LICENSE.txt](public/FONT-LICENSE.txt)。

推送到 `main` 会触发一次完整 Remotion 渲染。GitHub Actions 检查编码、尺寸、帧率、帧数和声道，渲染文件仅保留在此次运行的临时目录中。
