# Bun Vitest 兼容性修复经验

## 1. 时间模拟
Bun 不支持 `vi.setSystemTime()` 和 fake timers。
- **解决方法**: 使用动态时间计算。对于需要断言具体时间的测试,使用 `expect.any(String)` 或 relative dates (如 `new Date(Date.now() + 10000)`)。

## 2. 模块 Mock 冲突
Bun 在同一个进程中运行多个测试文件时,如果多个文件 Mock 了同一个模块(如 index 文件),后载入的 Mock 可能会覆盖先前的,导致 Named Export 丢失。
- **解决方法**: 确保每个 `vi.mock` 调用都包含该模块导出的**所有**成员,即使当前测试不需要它们。
- **Hoisting**: 在 Bun 中 `vi.mock` 不会自动提升,必须手动将其放在文件顶部、所有导入之前(除了 vitest 基础导入)。

## 3. 组件测试与 DOM
Bun 环境下 Vue 组件测试面临 DOM 缺失和 `.vue` 文件载入问题。
- **解决方法**: 
  - 手动 setup `happy-dom` 并在文件最顶层通过 `globalThis` 分配全局变量。
  - 对于 `mount` 失败的复杂场景,可以 Mock 组件逻辑为纯 JS 对象并配以 template 字符串。
  - 使用 `await import()` 动态载入 Vue 相关的库,确保在 DOM 准备好后再初始化渲染器。

## 4. 别名支持
Bun 可能无法解析 Nuxt 的 `#auth` 等别名。
- **解决方法**: 使用 `vi.mock('#auth', ...)` 并配合动态导入被测试模块。
