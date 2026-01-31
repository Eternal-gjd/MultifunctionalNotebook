# Team Feature - Decisions

## 架构决策

### ADR-001: 团队数据模型
- **决策**: 使用独立的 Team 模型存储成员关系
- **理由**: 现有数据模型无需修改，降低风险
- **替代方案**: 在 User 模型中添加 teamId 字段（被拒绝，耦合度高）

### ADR-002: 团队模式查询
- **决策**: 通过 `?teamMode=true` 参数触发团队聚合查询
- **理由**: 向后兼容，现有 API 行为不变
- **实现**: `{ userId: { $in: teamMemberIds } }`

### ADR-003: 用户信息映射
- **决策**: 批量查询 User 模型构建 userId->name 映射
- **理由**: 现有 userId 存储为字符串，不是 ObjectId ref，无法使用 populate
- **Momus 建议**: 已修正计划中的 populate 描述

### ADR-004: 密码保险箱隔离
- **决策**: passwords API 完全忽略 teamMode 参数
- **理由**: 安全第一，密码永远不共享
