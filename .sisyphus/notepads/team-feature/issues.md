# Team Feature - Issues

## 已知问题

（暂无）

## 需要注意的点

1. **邀请码生成**: 使用 `generateSecureCode(6)` from `server/utils/secureRandom.ts`
2. **userId 类型**: 现有代码 userId 是字符串，查询 User 时需转换为 ObjectId
3. **单团队约束**: 加入团队前需检查用户是否已在其他团队
