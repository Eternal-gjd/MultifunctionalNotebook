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

const props = defineProps<{
  data: {
    month: number
    income: number
    expense: number
  }[]
}>()

const loaded = ref(false)

const chartData = computed(() => {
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

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const
    },
    tooltip: {
      mode: 'index' as const,
      intersect: false
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(0, 0, 0, 0.05)'
      }
    },
    x: {
      grid: {
        display: false
      }
    }
  },
  interaction: {
    mode: 'index' as const,
    intersect: false
  }
}

onMounted(() => {
  loaded.value = true
})
</script>
