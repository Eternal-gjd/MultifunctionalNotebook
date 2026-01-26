<template>
  <div class="w-full h-[300px] flex justify-center">
    <Doughnut v-if="loaded && hasData" :data="chartData" :options="chartOptions" />
    <div
      v-else-if="loaded && !hasData"
      class="h-full flex items-center justify-center text-muted-foreground"
    >
      本月暂无数据
    </div>
    <div v-else class="h-full flex items-center justify-center text-muted-foreground">
      加载中...
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'vue-chartjs'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps<{
  data: {
    category: string
    total: number
    count: number
  }[]
}>()

const loaded = ref(false)
const hasData = computed(
  () => props.data && props.data.length > 0 && props.data.some((d) => d.total > 0)
)

// Generate colors
const colors = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#84cc16',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#d946ef',
  '#f43f5e',
  '#64748b'
]

const chartData = computed(() => {
  return {
    labels: props.data.map((d) => d.category),
    datasets: [
      {
        backgroundColor: colors,
        data: props.data.map((d) => d.total),
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right' as const,
      labels: {
        usePointStyle: true,
        boxWidth: 8
      }
    },
    tooltip: {
      callbacks: {
        label: (context: any) => {
          const index = context.dataIndex
          const item = props.data[index]
          return `${item.category}: ¥${item.total.toFixed(2)} (${item.count}笔)`
        }
      }
    }
  },
  cutout: '70%'
}

onMounted(() => {
  loaded.value = true
})
</script>
