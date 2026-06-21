<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from './stores/main'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import NotificationCenter from './components/NotificationCenter.vue'

const store = useStore()
const router = useRouter()
const isMobileMenuOpen = ref(false)
const showNotifications = ref(false)

const isDarkMode = computed(() => store.theme === 'dark')

onMounted(() => {
  store.loadTheme()
  store.loadLanguage()
  store.checkAuth()
})

const toggleTheme = () => {
  store.setTheme(isDarkMode.value ? 'light' : 'dark')
}

const toggleLanguage = () => {
  const nextLang = store.language === 'en' ? 'es' : 'en'
  store.setLanguage(nextLang)
}
</script>

<template>
  <div :class="['app', { 'dark-mode': isDarkMode }]">
    <Navbar 
      @toggle-theme="toggleTheme"
      @toggle-language="toggleLanguage"
      @toggle-notifications="showNotifications = !showNotifications"
    />
    
    <NotificationCenter v-if="showNotifications" />
    
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <Suspense>
          <component :is="Component" />
          <template #fallback>
            <div class="loading-screen">
              <div class="spinner"></div>
            </div>
          </template>
        </Suspense>
      </router-view>
    </main>

    <!-- Floating Elements for Futuristic Feel -->
    <div class="floating-elements">
      <div class="element element-1"></div>
      <div class="element element-2"></div>
      <div class="element element-3"></div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #0f1a1a 100%);
  color: #ffffff;
  transition: background-color 0.3s ease;
  position: relative;
  overflow-x: hidden;

  &.dark-mode {
    background: linear-gradient(135deg, #0a0a0a 0%, #0f1a1a 100%);
  }

  &:not(.dark-mode) {
    background: linear-gradient(135deg, #f5f5f5 0%, #e8f4f4 100%);
    color: #1a1a1a;
  }
}

.main-content {
  margin-top: 70px;
  min-height: calc(100vh - 70px);
  position: relative;
  z-index: 1;
  animation: fadeIn 0.6s ease-in;
}

.loading-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: radial-gradient(circle, rgba(47, 200, 140, 0.1) 0%, transparent 70%);

  .spinner {
    width: 50px;
    height: 50px;
    border: 3px solid rgba(47, 200, 140, 0.3);
    border-top-color: #2fc88c;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
}

.floating-elements {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;

  .element {
    position: absolute;
    background: radial-gradient(circle, rgba(47, 200, 140, 0.2) 0%, transparent 70%);
    border-radius: 50%;
    filter: blur(80px);
    animation: float 20s infinite ease-in-out;

    &.element-1 {
      width: 300px;
      height: 300px;
      top: -150px;
      left: -150px;
      animation-delay: 0s;
    }

    &.element-2 {
      width: 200px;
      height: 200px;
      top: 50%;
      right: -100px;
      animation-delay: 5s;
    }

    &.element-3 {
      width: 250px;
      height: 250px;
      bottom: -125px;
      left: 30%;
      animation-delay: 10s;
    }
  }
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0);
    opacity: 0.3;
  }
  50% {
    transform: translate(30px, 30px);
    opacity: 0.6;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-top: 60px;
    min-height: calc(100vh - 60px);
  }
}
</style>
