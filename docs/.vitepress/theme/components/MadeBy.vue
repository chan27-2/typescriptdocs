<template>
  <p class="made-by">
    Made by <a href="https://kadarla.com" target="_blank" rel="noopener">Sai Chandan Kadarla</a>
  </p>
</template>

<style scoped>
.made-by {
  margin: 24px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.made-by a {
  color: var(--vp-c-text-2);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.15s;
}

.made-by a:hover {
  color: var(--vp-c-brand-1);
}
</style>
