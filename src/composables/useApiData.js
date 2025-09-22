
import { ref, watch } from 'vue';
import { fetchPaginatedData } from '@/api/client';

export function useApiData(endpoint, initialParams = {}) {
  const data = ref([]);
  const loading = ref(false);
  const error = ref(null);
  const total = ref(0);
  const currentPage = ref(1);
  const pageSize = ref(500);

  const fetchData = async (params = {}) => {
    loading.value = true;
    error.value = null;
    
    try {
      const queryParams = {
        page: currentPage.value,
        limit: pageSize.value,
        ...initialParams,
        ...params
      };

      console.log(`API Request: ${endpoint}`, queryParams);
      
      const response = await fetchPaginatedData(endpoint, queryParams);
      
      console.log(`API Response: ${endpoint}`, response);
      
      // Универсальная обработка разных форматов ответа
      if (Array.isArray(response)) {
        data.value = response;
        total.value = response.length;
      } else if (response.data && Array.isArray(response.data)) {
        data.value = response.data;
        total.value = response.total || response.data.length;
      } else if (response.sales && Array.isArray(response.sales)) {
        data.value = response.sales;
        total.value = response.total || response.sales.length;
      } else {
        data.value = [];
        total.value = 0;
        console.warn('Unexpected API response format:', response);
      }
      
    } catch (err) {
      error.value = err.message;
      console.error(`API Error (${endpoint}):`, err);
    } finally {
      loading.value = false;
    }
  };

  watch(currentPage, () => {
    fetchData();
  });

  return {
    data,
    loading,
    error,
    total,
    currentPage,
    pageSize,
    fetchData
  };
}