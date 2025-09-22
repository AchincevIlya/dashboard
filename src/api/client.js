// src/api/client.js
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || 'http://109.73.206.144:6969/api';
const apiKey = import.meta.env.VITE_API_KEY || 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie';

const client = axios.create({
  baseURL,
  timeout: 15000,
  params: { // Ключ передается как параметр, а не в headers!
    key: apiKey
  }
});

// Функция для загрузки данных с пагинацией
export const fetchPaginatedData = async (endpoint, params = {}) => {
  try {
    const response = await client.get(endpoint, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    throw error;
  }
};

export default client;