<template>
  <div class="sales-page">
    <h1>Sales</h1>
    
    <!-- Фильтры -->
    <div class="filters">
      <el-date-picker
        v-model="filters.dateFrom"
        type="date"
        placeholder="Date From"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 200px; margin-right: 10px;"
      />
      <el-date-picker
        v-model="filters.dateTo"
        type="date"
        placeholder="Date To"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 200px; margin-right: 10px;"
      />
      <el-button 
        type="primary" 
        @click="loadData" 
        :loading="loading"
        icon="Search"
      >
        Load Sales
      </el-button>
      <el-button @click="resetFilters">Reset</el-button>
    </div>


    <!-- Статистика -->
    <div class="stats" v-if="data.length > 0">
      <el-card shadow="hover">
        <div>Total Sales: {{ data.length }}</div>
        <div>Total Revenue: {{ totalRevenue.toLocaleString() }} ₽</div>
        <div>Average Sale: {{ averageSale.toLocaleString() }} ₽</div>
      </el-card>
    </div>

    <!-- Загрузка и ошибки -->
    <div v-if="loading" class="loading">
      <el-alert title="Loading sales data..." type="info" :closable="false" />
    </div>
    <div v-if="error" class="error">
      <el-alert :title="'Error: ' + error" type="error" />
      <el-button @click="testApiConnection" type="text">Test API Connection</el-button>
    </div>

    <!-- График -->
    <BarChart v-if="data.length > 0 && !loading" :chart-data="chartData" />

    <!-- Таблица -->
    <DataTable 
      v-if="data.length > 0 && !loading"
      :columns="dynamicColumns" 
      :rows="paginatedData" 
      :loading="loading"
    />

    <!-- Пагинация -->
    <Pagination 
      v-if="data.length > 0 && !loading"
      v-model:current-page="currentPage"
      :total="data.length" 
      :page-size="pageSize"
    />

    <!-- Пустое состояние -->
    <div v-if="data.length === 0 && !loading && !error" class="empty-state">
      <el-empty description="No sales data found">
        <el-button type="primary" @click="loadData">Load Sales</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useApiData } from '@/composables/useApiData'
import DataTable from '@/components/DataTable.vue'
import Pagination from '@/components/Pagination.vue'
import BarChart from '@/components/BarChart.vue'

// Используем хук для загрузки данных
const { data, loading, error, currentPage, pageSize, fetchData } = useApiData('/sales');

const filters = ref({
  dateFrom: getDefaultDateFrom(),
  dateTo: new Date().toISOString().split('T')[0]
})

function getDefaultDateFrom() {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  return date.toISOString().split('T')[0];
}

// Динамические колонки на основе структуры данных
const dynamicColumns = computed(() => {
  if (data.value.length === 0) return [];
  
  const firstItem = data.value[0];
  const columns = [];
  
  // Автоматически создаем колонки на основе полей первого элемента
  Object.keys(firstItem).forEach(key => {
    if (key !== 'id' && !key.includes('_')) { // Исключаем технические поля
      columns.push({
        prop: key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
        width: key.length > 10 ? 200 : 150,
        sortable: true
      });
    }
  });
  
  return columns.slice(0, 6); // Ограничиваем количество колонок
})

// Загрузка данных при монтировании
onMounted(() => {
  loadData();
})

const loadData = async () => {
  const params = {};
  
  if (filters.value.dateFrom) {
    params.dateFrom = filters.value.dateFrom;
  }
  if (filters.value.dateTo) {
    params.dateTo = filters.value.dateTo;
  }
  
  console.log('Loading sales with params:', params);
  await fetchData(params);
}

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return data.value.slice(start, start + pageSize.value);
})

const totalRevenue = computed(() => {
  // Пытаемся найти поле с суммой
  const amountField = findAmountField();
  return data.value.reduce((sum, item) => sum + (parseFloat(item[amountField]) || 0), 0);
})

const averageSale = computed(() => {
  return data.value.length > 0 ? Math.round(totalRevenue.value / data.value.length) : 0;
})

// Функция для поиска поля с суммой
const findAmountField = () => {
  if (data.value.length === 0) return 'amount';
  
  const firstItem = data.value[0];
  const amountFields = ['amount', 'total', 'price', 'sum', 'revenue', 'value'];
  
  for (const field of amountFields) {
    if (firstItem[field] !== undefined) {
      console.log('Using amount field:', field);
      return field;
    }
  }
  
  // Если не нашли, берем первое числовое поле
  for (const key in firstItem) {
    if (typeof firstItem[key] === 'number') {
      console.log('Using numeric field:', key);
      return key;
    }
  }
  
  return 'amount'; // fallback
}

const chartData = computed(() => {
  if (data.value.length === 0) return { labels: [], datasets: [] };
  
  const amountField = findAmountField();
  const chartItems = data.value.slice(0, 15);
  
  return {
    labels: chartItems.map((item, index) => {
      // Пытаемся использовать поле с датой или индекс
      if (item.date) return item.date.substring(0, 10);
      if (item.sale_id) return `Sale ${item.sale_id}`;
      return `Item ${index + 1}`;
    }),
    datasets: [
      {
        label: `Sales ${amountField}`,
        data: chartItems.map(item => parseFloat(item[amountField]) || 0),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      },
    ],
  };
})

const testApiConnection = async () => {
  console.log('Testing API connection...');
  try {
    const response = await fetch('http://109.73.206.144:6969/api/sales?key=E6kUTYrYwZq2tN4QEtyzsbEBk3ie');
    const result = await response.json();
    console.log('API Test Result:', result);
    alert('API Connection Successful! Check console for details.');
  } catch (err) {
    console.error('API Test Error:', err);
    alert('API Connection Failed: ' + err.message);
  }
}

const resetFilters = () => {
  filters.value = {
    dateFrom: getDefaultDateFrom(),
    dateTo: new Date().toISOString().split('T')[0]
  };
  loadData();
}
</script>

<style scoped>
.sales-page {
  padding: 20px;
}

.filters {
  margin: 20px 0;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.stats {
  margin: 15px 0;
}

.stats .el-card {
  display: inline-block;
  padding: 15px 20px;
}

.debug-info {
  margin: 10px 0;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.loading, .error {
  margin: 20px 0;
}

.empty-state {
  margin: 50px 0;
  text-align: center;
}
</style>