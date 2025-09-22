<template>
  <div class="stocks-page">
    <h1>Stocks</h1>
    
    <!-- Фильтры - ТОЛЬКО dateFrom для stocks -->
    <div class="filters">
      <el-date-picker
        v-model="filters.dateFrom"
        type="date"
        placeholder="Date From"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 200px; margin-right: 10px;"
      />
      <el-input 
        v-model="filters.search" 
        placeholder="Search products..." 
        style="width: 250px; margin-right: 10px;"
        clearable
        @input="handleSearch"
      />
      <el-button 
        type="primary" 
        @click="loadData" 
        :loading="loading"
        icon="Box"
      >
        Load Stocks
      </el-button>
      <el-button @click="resetFilters">Reset</el-button>
    </div>

    <!-- Статистика -->
    <div class="stats" v-if="data.length > 0">
      <el-card shadow="hover">
        <div>Total Products: {{ filteredData.length }}</div>
        <div>Total Quantity: {{ totalQuantity.toLocaleString() }}</div>
        <div>Low Stock Items (<10): {{ lowStockCount }}</div>
        <div>Out of Stock: {{ outOfStockCount }}</div>
      </el-card>
    </div>

    <!-- Загрузка и ошибки -->
    <div v-if="loading" class="loading">
      <el-alert title="Loading stocks data..." type="info" :closable="false" />
    </div>
    <div v-if="error" class="error">
      <el-alert :title="'Error: ' + error" type="error" />
    </div>

    <!-- График -->
    <div v-if="filteredData.length > 0 && !loading" class="chart-container">
      <h3>Top 15 Products by Quantity</h3>
      <BarChart :chart-data="chartData" />
    </div>

    <!-- Таблица -->
    <DataTable 
      v-if="filteredData.length > 0 && !loading"
      :columns="dynamicColumns" 
      :rows="paginatedData" 
      :loading="loading"
    />

    <!-- Пагинация -->
    <Pagination 
      v-if="filteredData.length > 0 && !loading"
      v-model:current-page="currentPage"
      :total="filteredData.length" 
      :page-size="pageSize"
    />

    <!-- Пустое состояние -->
    <div v-if="filteredData.length === 0 && !loading && !error" class="empty-state">
      <el-empty description="No stocks data found">
        <el-button type="primary" @click="loadData">Load Stocks</el-button>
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
const { data, loading, error, currentPage, pageSize, fetchData } = useApiData('/stocks');

const filters = ref({
  dateFrom: new Date().toISOString().split('T')[0], // Сегодня по умолчанию
  search: ''
})

// Динамические колонки на основе структуры данных
const dynamicColumns = computed(() => {
  if (data.value.length === 0) return [];
  
  const firstItem = data.value[0];
  const columns = [];
  
  console.log('First stock item:', firstItem);
  
  // Автоматически создаем колонки на основе полей первого элемента
  Object.keys(firstItem).forEach(key => {
    if (key !== 'id') {
      columns.push({
        prop: key,
        label: formatColumnLabel(key),
        width: getColumnWidth(key),
        sortable: true
      });
    }
  });
  
  return columns.slice(0, 8); // Ограничиваем количество колонок
})

// Форматирование названий колонок
const formatColumnLabel = (key) => {
  const labels = {
    sku: 'SKU',
    nm_id: 'NM ID',
    subject: 'Category',
    brand: 'Brand',
    price: 'Price',
    discount: 'Discount',
    spp: 'SPP',
    quantity: 'Quantity',
    finished: 'Finished',
    in_way: 'In Way'
  };
  return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
}

// Функция для определения ширины колонки
const getColumnWidth = (key) => {
  const widths = {
    sku: 120,
    nm_id: 100,
    subject: 200,
    brand: 150,
    price: 100,
    discount: 100,
    spp: 80,
    quantity: 100,
    finished: 100,
    in_way: 100
  };
  return widths[key] || 150;
}

// Фильтрация данных по поиску
const filteredData = computed(() => {
  if (!filters.value.search) return data.value;
  
  const searchLower = filters.value.search.toLowerCase();
  return data.value.filter(item => 
    (item.subject && item.subject.toLowerCase().includes(searchLower)) ||
    (item.brand && item.brand.toLowerCase().includes(searchLower)) ||
    (item.sku && item.sku.toString().includes(searchLower)) ||
    (item.nm_id && item.nm_id.toString().includes(searchLower))
  );
})

// Загрузка данных при монтировании
onMounted(() => {
  loadData();
})

const loadData = async () => {
  const params = {};
  
  // Stocks использует только dateFrom
  if (filters.value.dateFrom) {
    params.dateFrom = filters.value.dateFrom;
  }
  
  console.log('Loading stocks with params:', params);
  await fetchData(params);
}

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredData.value.slice(start, start + pageSize.value);
})

const totalQuantity = computed(() => {
  const quantityField = findQuantityField();
  return filteredData.value.reduce((sum, item) => sum + (parseInt(item[quantityField]) || 0), 0);
})

const lowStockCount = computed(() => {
  const quantityField = findQuantityField();
  return filteredData.value.filter(item => (parseInt(item[quantityField]) || 0) < 10).length;
})

const outOfStockCount = computed(() => {
  const quantityField = findQuantityField();
  return filteredData.value.filter(item => (parseInt(item[quantityField]) || 0) === 0).length;
})

// Функция для поиска поля с количеством
const findQuantityField = () => {
  if (data.value.length === 0) return 'quantity';
  
  const firstItem = data.value[0];
  const quantityFields = ['quantity', 'qty', 'stock', 'amount', 'count', 'number'];
  
  for (const field of quantityFields) {
    if (firstItem[field] !== undefined) {
      console.log('Using quantity field:', field);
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
  
  return 'quantity';
}

// Функция для поиска поля с названием
const findNameField = () => {
  if (data.value.length === 0) return 'subject';
  
  const firstItem = data.value[0];
  const nameFields = ['subject', 'name', 'title', 'product', 'brand', 'description'];
  
  for (const field of nameFields) {
    if (firstItem[field] !== undefined) {
      console.log('Using name field:', field);
      return field;
    }
  }
  
  return 'subject';
}

const chartData = computed(() => {
  if (filteredData.value.length === 0) return { labels: [], datasets: [] };
  
  const quantityField = findQuantityField();
  const nameField = findNameField();
  
  // Сортируем по количеству и берем топ-15
  const chartItems = [...filteredData.value]
    .sort((a, b) => (parseInt(b[quantityField]) || 0) - (parseInt(a[quantityField]) || 0))
    .slice(0, 15);
  
  return {
    labels: chartItems.map(item => {
      const name = item[nameField] || 'Unknown Product';
      // Обрезаем длинные названия
      return name.length > 20 ? name.substring(0, 20) + '...' : name;
    }),
    datasets: [
      {
        label: `Stock Quantity`,
        data: chartItems.map(item => parseInt(item[quantityField]) || 0),
        backgroundColor: 'rgba(153, 102, 255, 0.6)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1
      },
    ],
  };
})

const handleSearch = () => {
  currentPage.value = 1; // Сбрасываем на первую страницу при поиске
}

const resetFilters = () => {
  filters.value = {
    dateFrom: new Date().toISOString().split('T')[0],
    search: ''
  };
  currentPage.value = 1;
  loadData();
}

// Логируем структуру данных для отладки
watch(data, (newData) => {
  if (newData.length > 0) {
    console.log('Stocks data structure:', newData[0]);
    console.log('Available fields:', Object.keys(newData[0]));
  }
})
</script>

<style scoped>
.stocks-page {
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
  margin-right: 15px;
}

.stats div {
  margin: 5px 0;
  font-weight: bold;
  font-size: 14px;
}

.debug-info {
  margin: 10px 0;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
}

.loading, .error {
  margin: 20px 0;
}

.empty-state {
  margin: 50px 0;
  text-align: center;
}

.chart-container {
  margin: 30px 0;
}

.chart-container h3 {
  text-align: center;
  margin-bottom: 15px;
  color: #333;
}
</style>