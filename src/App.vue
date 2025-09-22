<template>
  <div id="app">
    <!-- Меню для переключения страниц -->
    <nav style="padding: 10px; background: #f0f0f0;">
      <router-link to="/incomes" style="margin-right: 10px;">Incomes</router-link>
      <router-link to="/orders" style="margin-right: 10px;">Orders</router-link>
      <router-link to="/sales" style="margin-right: 10px;">Sales</router-link>
      <router-link to="/stocks">Stocks</router-link>
    </nav>

    <!-- Контейнер для страниц -->
    <router-view />
  </div>
</template>

<script setup>
// Пока ничего не нужно
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
}
nav a {
  text-decoration: none;
  color: #42b983;
  margin-right: 15px;
}
nav a.router-link-active {
  font-weight: bold;
  color: #35495e;
}
</style>


