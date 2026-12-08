# 盛乐青年 H5

## 本地预览

解压后，在本目录打开终端。使用 Node.js 20.19+，运行以下命令并打开终端显示的地址。

```sh
npm ci
npm exec -- vite preview --outDir dist
```

也可以用 VS Code 的 Live Server 打开 `dist/index.html`。项目通过本地 HTTP 运行。

## 替换五张海报底图

打开 `dist/assets/posters/`，用新图覆盖同名 PNG。原图尺寸为 **640 × 1136 px**，也可用相同比例的更高清图片，比如 **960 × 1704 px**。画面上的头像、青年类型、口号和三个标签由程序叠加，请在底图中给它们留出空间。

| 文件名 | 海报 |
| --- | --- |
| `poster-pink.png` | 浪漫派青年 |
| `poster-yellow.png` | 好奇派青年 |
| `poster-purple.png` | 灵感派青年 |
| `poster-blue.png` | 自在派青年 |
| `poster-green.png` | 行动派青年 |

覆盖图片后刷新预览即可。揭晓动画中的描边会在动画结束时消失，保存的 PNG 里没有这一层描边。

## 文件结构

```mermaid
flowchart LR
  root["shengle-youth-h5-local"] --> dist["dist/ 网页发布目录"]
  root --> src["src/ Vue 源码"]
  root --> build["package.json / package-lock.json / vite.config.js"]
  dist --> html["index.html 页面入口、问卷与主题映射"]
  dist --> assets["assets/ 素材"]
  dist --> bundle["portrait/ Vue 编译产物"]
  assets --> posters["posters/ 五张可直接替换的海报底图"]
  assets --> other["cover/、status/、partner/、reveal/"]
  posters --> pink["poster-pink.png 浪漫派"]
  posters --> yellow["poster-yellow.png 好奇派"]
  posters --> purple["poster-purple.png 灵感派"]
  posters --> blue["poster-blue.png 自在派"]
  posters --> green["poster-green.png 行动派"]
  src --> views["views/ 照片和结果页"]
  src --> components["components/ 转场、刮卡、海报"]
  src --> core["core/ 动效参数、照片处理、PNG 导出"]
```

只改底图时，直接覆盖 `dist/assets/posters/` 下的图片。改动 `src/` 后运行 `npm run build`，会重新生成 `dist/portrait/`。

## 调整完成后发布到 GitHub Pages

将 **dist 的内容** 放入 GitHub 仓库的发布分支根目录，使 `index.html`、`assets/` 和 `portrait/` 同级。然后在仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，选该分支和 **/(root)**，保存后打开 Pages 给出的网址。
