// 数字动画 composable - 实现数字从0开始递增的动画效果
export function useAnimatedNumber(
  targetValue: Ref<number> | number,
  duration: number = 800
) {
  const displayValue = ref(0)
  const isAnimating = ref(false)

  // 将目标值转换为 ref（如果还不是的话）
  const targetRef = isRef(targetValue) ? targetValue : ref(targetValue)

  // 动画函数
  const animate = () => {
    const startValue = 0
    const endValue = targetRef.value
    const startTime = performance.now()

    isAnimating.value = true

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      // 使用 easeOutQuart 缓动函数，让动画更自然
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)

      displayValue.value = startValue + (endValue - startValue) * easeOutQuart

      if (progress < 1) {
        requestAnimationFrame(step)
      } else {
        displayValue.value = endValue
        isAnimating.value = false
      }
    }

    requestAnimationFrame(step)
  }

  // 监听目标值变化，触发动画
  watch(
    () => targetRef.value,
    () => {
      animate()
    },
    { immediate: true }
  )

  return {
    displayValue: computed(() => displayValue.value),
    isAnimating: computed(() => isAnimating.value)
  }
}
