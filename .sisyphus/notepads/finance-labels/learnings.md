
## Dynamic Labels for Custom Date Range
- **Pattern**: Use computed properties to dynamically switch labels based on state (e.g., `isCustomRange`).
- **Context**: In finance summary cards, labels should reflect "This Month" vs "Custom Range" ("本月" vs "周期内").
- **Implementation**:
  ```typescript
  const isCustomRange = computed(() => customStartDate.value !== '' && customEndDate.value !== '')
  const incomeLabel = computed(() => isCustomRange.value ? '周期内收入' : '本月收入')
  ```
- **Benefit**: Improves user clarity and prevents misleading information when filtering by custom dates.
