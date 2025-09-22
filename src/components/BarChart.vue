<template>
  <div class="bar-chart">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import {
  Chart,
  BarController,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Регистрируем необходимые компоненты Chart.js
Chart.register(BarController, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const props = defineProps({
  chartData: {
    type: Object,
    required: true
  }
});

const chartCanvas = ref(null);
let chartInstance = null;

onMounted(() => {
  renderChart();
});

watch(() => props.chartData, () => {
  renderChart();
}, { deep: true });

const renderChart = () => {
  if (!chartCanvas.value) return;

  // Уничтожаем предыдущий график
  if (chartInstance) {
    chartInstance.destroy();
  }

  // Создаем новый график
  chartInstance = new Chart(chartCanvas.value, {
    type: 'bar',
    data: props.chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: props.chartData.datasets[0]?.label || 'Chart'
        }
      }
    }
  });
};
</script>

<style scoped>
.bar-chart {
  width: 100%;
  height: 400px;
  margin: 20px 0;
}
</style>