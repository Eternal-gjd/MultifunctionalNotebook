<template>
  <div class="w-full h-[300px]">
    <Bar v-if="loaded" :data="chartData" :options="chartOptions" />
    <div v-else class="h-full flex items-center justify-center text-muted-foreground">
      加载中...
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

// 普通模式数据
interface NormalData {
  month: number
  income: number
  expense: number
}

// 按成员分组模式数据
interface MemberTrendData {
  memberId: string
  memberName: string
  data: {
    month: number
    income: number
    expense: number
  }[]
}

const props = defineProps<{
  data: NormalData[]
  memberData?: MemberTrendData[]
  groupByMember?: boolean
  displayType?: 'income' | 'expense' | 'balance'
}>()

const loaded = ref(false)

// 成员颜色映射
const memberColors = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#6366f1'  // indigo
]

const chartData = computed(() => {
  // 按成员分组模式
  if (props.groupByMember && props.memberData && props.memberData.length > 0) {
    const displayType = props.displayType || 'expense'
    const datasets = props.memberData.map((member, index) => {
      const color = memberColors[index % memberColors.length]
      let data: number[]

      if (displayType === 'balance') {
        data = member.data.map((d) => d.income - d.expense)
      } else if (displayType === 'income') {
        data = member.data.map((d) => d.income)
      } else {
        data = member.data.map((d) => d.expense)
      }

      return {
        label: member.memberName,
        backgroundColor: color,
        data,
        borderRadius: 4
      }
    })

    return {
      labels: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
      datasets
    }
  }

  // 普通模式（按收入/支出分组）
  return {
    labels: props.data.map((d) => `${d.month}月`),
    datasets: [
      {
        label: '收入',
        backgroundColor: '#10b981', // emerald-500
        data: props.data.map((d) => d.income),
        borderRadius: 4
      },
      {
        label: '支出',
        backgroundColor: '#ef4444', // red-500
        data: props.data.map((d) => d.expense),
        borderRadius: 4
      }
    ]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const
    },
    tooltip: {
      mode: 'index' as const,
      intersect: false,
      callbacks: props.groupByMember
        ? {
            label: (context: any) => {
              const value = context.raw
              return `${context.dataset.label}: ¥${value.toFixed(2)}`
            }
          }
        : undefined
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      stacked: props.groupByMember,
      grid: {
        color: 'rgba(0, 0, 0, 0.05)'
      }
    },
    x: {
      stacked: props.groupByMember,
      grid: {
        display: false
      }
    }
  },
  interaction: {
    mode: 'index' as const,
    intersect: false
  }
}))

onMounted(() => {
  loaded.value = true
})
</script>
