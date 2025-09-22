<template>
  <el-pagination
    background
    layout="prev, pager, next, sizes, total"
    :total="total"
    :page-size="pageSize"
    v-model:current-page="currentPage"
    @size-change="onSizeChange"
    @current-change="onPageChange"
  />
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  total: { type: Number, required: true },
  pageSize: { type: Number, default: 20 },
  modelValue: { type: Number, default: 1 },
});

const emit = defineEmits(['update:modelValue', 'change', 'size']);

const currentPage = ref(props.modelValue);

watch(() => props.modelValue, (v) => {
  currentPage.value = v;
});

function onPageChange(page) {
  emit('update:modelValue', page);
  emit('change', page);
}

function onSizeChange(size) {
  emit('size', size);
}
</script>
