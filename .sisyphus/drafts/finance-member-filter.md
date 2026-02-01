# Draft: 财务记录页面 - 团队成员过滤功能

## 需求总结 (confirmed)

用户希望在财务记录页面的团队模式下，添加个人维度过滤功能：
1. 可以切换查看某个团队成员的数据
2. 左侧列表快速切换成员
3. 可隐藏侧边栏，默认隐藏

## 已确认的上下文

### 前端 (finance/index.vue)
- 697 行代码
- 使用 `inject('teamMode')` 获取团队模式状态
- `watch(teamMode)` 监听变化重新获取数据
- 调用 API 时传递 `teamMode: 'true'` 参数
- 已有 header 控件：月份选择器、日期范围、分类/账户管理按钮

### useTeam composable
- 提供 `team` 对象，包含 `members: TeamMember[]`
- `TeamMember` 包含：userId, userName?, userEmail?, role

### API 层
- `transactions/index.get.ts`: 支持 teamMode，返回 ownerId 和 ownerName
- `stats.get.ts`: 支持 teamMode，聚合所有成员数据
- **需要新增**: `filterByUserId` 参数支持按用户筛选

### UI 模式参考
- 成员头像：圆形首字母
- 侧边栏动画：`-translate-x-full` + transition

## 用户确认的决策

1. **"全部成员"选项**: ✅ 需要 - 列表第一项为"全部成员"，选中后显示团队汇总
2. **切换按钮位置**: 页面左边缘固定（类似抽屉把手）
3. **侧边栏样式**: 推挤式 - 侧边栏滑出时，主内容区域向右收缩
4. **仅团队模式可见**: ✅ 只在 teamMode = true 时显示

## 技术决策

- 侧边栏宽度: ~200px
- 状态管理: 使用 ref 在页面内管理 `selectedMemberId` 和 `sidebarOpen`
- API 参数: 新增 `filterByUserId` 查询参数
- 默认值: `selectedMemberId = null` 表示"全部成员"

## Scope Boundaries

### INCLUDE
- 成员过滤侧边栏组件
- 成员选择状态管理
- API 层 filterByUserId 参数
- UI 切换按钮

### EXCLUDE (待确认)
- 密码模块（按项目约定不支持 teamMode）
- 其他页面的成员过滤（仅 finance 页面）
