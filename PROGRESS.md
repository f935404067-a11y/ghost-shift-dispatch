# Ghost Shift — 进度 PROGRESS

更新时间：2026-11-30（柬埔寨时间）。目标：2026-12-04 白天前完成，12-05 05:00（柬埔寨时间）提交。

## 已完成（tasks.md 1–9）

- [x] 1. 脚手架：`index.html`（5 个标签页）+ `styles.css`（近黑底 + 磷光绿 + 琥珀色夜班主题，大按钮）+ `manifest.json` + `sw.js`（缓存应用壳）+ `icon-192.png` / `icon-512.png`
- [x] 2. 种子数据：`data/seed.json` — 6 家示例工厂（NR1–NR4，公里数、占位联系方式）、12 名示例工人、6 个调色配方；全部标注示例，无真实姓名/工厂/电话
- [x] 3. 派工板：显示明日日期、工厂（国道/公里/预计车程/联系方式）、工人分配/移除、建议车辆、未分配工人；在线/离线徽章
- [x] 4. 地图：Leaflet + OSM CDN 标记 6 家工厂；离线或 Leaflet 不可用时显示预置国道清单（国道 + 公里 + 预计车程）
- [x] 5. 调色配方本：红黄蓝 + 白/黑滑块，canvas 实时色块 + HEX 值 + 比例文本，压色备注，配方可保存/调入/删除，保存进 localStorage
- [x] 6. 计件工资：每人登记件数，工资 = 件数 × 单价（默认 $0.08/件，可改）；USD 基准，同时显示 RMB（默认 7.1）与 KHR（默认 4000），汇率可改，改一个数全表自动重算；合计自动重算
- [x] 7. 报价单：件数 / 单价 / 定金比例输入，定金 + 尾款 = 总额自动重算，三币种显示，可打印（window.print，打印时只印报价单）
- [x] 8. 三语切换：中文 / ខ្មែរ / English，无需刷新；高棉语为草稿翻译，界面页脚与 app.js 注释均注明“未经母语者核对”
- [x] 9. 测试：`tests/calc.test.mjs`，9 个测试全部通过，含三条 property 检查（工资随件数单调增；报价定金+尾款=总额；调色比例和为 100%，另有 200 次随机 fuzz）

## 测试结果

- `node --test`：9/9 通过（9 tests, 0 fail）
- `node --test tests/calc.test.mjs`：9/9 通过
- ⚠️ 注意：本机 Node v24.22.1 上，`node --test tests/`（目录形式）会失败——经最小复现确认这是 Node 24 test runner 的行为（把目录参数当文件执行），与本项目代码无关。演示/提交时用 `node --test` 或 `node --test tests/calc.test.mjs`。
- `node --check app.js`：语法通过；`index.html` 无重复 id；本地 HTTP 服务 6 个文件全部 200。

## 本地运行验证

```bash
cd ~/workspace/kiroween/ghost-shift
node --test            # 9/9 通过
python3 -m http.server 8931
# 浏览器打开 http://localhost:8931/ （需用 http 服务，file:// 下 ES module 无法加载）
```

数据存在浏览器 localStorage，key 为 `ghost-shift-v1`；断网后刷新仍可用，顶部徽章变“离线”。

## 未做（tasks.md 10–12，待后续）

- [ ] 10. 部署 GitHub Pages（任务明确要求不联网部署、不建仓库——已按指令跳过）
- [ ] 11. 3 分钟演示视频脚本
- [ ] 12. README + LICENSE（MIT）+ KIRO-USAGE.md
