# 全工具重设计范围

本轮选择页：http://127.0.0.1:52302/，问题 key 02772e75。在用户选定前，草案仅用于比较，不替换工作页面。

## 已确认

首页优先呈现在读、最近记录和直接新增；保留钟盘及年度星图。整套工具使用一致的字体、间距、颜色、状态词与控件。年度收藏继续使用最简封面网格、完成月份、小范围视图菜单和独立导出排版。禁止添加语录、抒情空状态、排名和打卡叙事。

## 落地顺序

1. 首页 `src/pages/Home.jsx` 及 home 组件：调整信息主次，保留钟盘真实交互；直接新增继续复用现有记录流程。
2. 新增与编辑：`src/components/add/QuickAddSheet.jsx`、`src/components/trace/TraceForm.jsx`、`src/pages/EditTracePage.jsx`。统一搜索、类别选择、日期与持续状态操作，检查手机键盘与滚动。
3. 回看：`src/pages/TimelinePage.jsx`、timeline 组件及 `src/pages/AnnualPage.jsx`。保留时间线、月历、年度星图和封面年度收藏，统一筛选与导航。
4. 设置：`src/pages/SettingsPage.jsx` 及 settings 组件。保留现有外观、数据与演示功能，建立明确分组。
5. 使用演示数据检查 320px、390px 和桌面窗口，检查真实空状态、长标题、无封面与多条在读；运行受影响的现有测试，并按 Impeccable 完成评审和系统文档。

风格方向待选，不提前把当前视觉写入 DESIGN.md。
