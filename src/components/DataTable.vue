<template>
  <div class="data-table">
    <el-table 
      :data="rows" 
      style="width: 100%" 
      height="400"
      stripe
      border
      v-loading="loading"
    >
      <el-table-column
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :sortable="col.sortable !== false"
        :formatter="col.formatter">
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
const props = defineProps({
  rows: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
});
</script>

<style scoped>
.data-table {
  margin: 20px 0;
  border-radius: 8px;
  overflow: hidden;
}
</style>