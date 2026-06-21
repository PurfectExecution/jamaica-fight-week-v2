import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

export const useStore = defineStore('main', () => {
  // State
  const user = ref<any>(null)
  const theme = ref<'light' | 'dark'>('dark')
  const language = ref<'en' | 'es'>('en')
  const fighters = ref<any[]>([])
  const articles = ref<any[]>([])
  const favorites = ref<string[]>([])
  const notifications = ref<any[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!user.value)

  // Auth Methods
  const signup = async (email: string, password: string, username: string) => {
    try {
      isLoading.value = true
      const { data } = await axios.post(`${API_URL}/auth/signup`, {
        email,
        password,
        username
      })
      localStorage.setItem('token', data.token)
      user.value = data.user
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Signup failed'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const login = async (email: string, password: string) => {
    try {
      isLoading.value = true
      const { data } = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      })
      localStorage.setItem('token', data.token)
      user.value = data.user
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Login failed'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const socialLogin = async (provider: string, token: string) => {
    try {
      isLoading.value = true
      const { data } = await axios.post(`${API_URL}/auth/social`, {
        provider,
        token
      })
      localStorage.setItem('token', data.token)
      user.value = data.user
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Social login failed'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    user.value = null
    favorites.value = []
    localStorage.removeItem('token')
  }

  const checkAuth = async () => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const { data } = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        user.value = data
      } catch {
        logout()
      }
    }
  }

  // Fighter Methods
  const fetchFighters = async (filters?: any) => {
    try {
      isLoading.value = true
      const params = new URLSearchParams(filters)
      const { data } = await axios.get(`${API_URL}/fighters?${params}`)
      fighters.value = data
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch fighters'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const getFighterById = async (id: string) => {
    try {
      isLoading.value = true
      const { data } = await axios.get(`${API_URL}/fighters/${id}`)
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch fighter'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const createFighter = async (fighterData: any, photo?: File) => {
    try {
      isLoading.value = true
      const token = localStorage.getItem('token')
      const formData = new FormData()
      Object.keys(fighterData).forEach(key => {
        formData.append(key, fighterData[key])
      })
      if (photo) formData.append('photo', photo)

      const { data } = await axios.post(`${API_URL}/fighters`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })
      fighters.value.unshift(data)
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to create fighter'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Article Methods
  const fetchArticles = async (filters?: any) => {
    try {
      isLoading.value = true
      const params = new URLSearchParams(filters)
      const { data } = await axios.get(`${API_URL}/articles?${params}`)
      articles.value = data
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch articles'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const getArticleBySlug = async (slug: string) => {
    try {
      isLoading.value = true
      const { data } = await axios.get(`${API_URL}/articles/${slug}`)
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch article'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Favorites Methods
  const addFavorite = async (fighterId: string) => {
    try {
      const token = localStorage.getItem('token')
      await axios.post(`${API_URL}/favorites`, { fighter_id: fighterId }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      favorites.value.push(fighterId)
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to add favorite'
      throw err
    }
  }

  const removeFavorite = async (fighterId: string) => {
    try {
      const token = localStorage.getItem('token')
      await axios.delete(`${API_URL}/favorites/${fighterId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      favorites.value = favorites.value.filter(id => id !== fighterId)
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to remove favorite'
      throw err
    }
  }

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem('token')
      const { data } = await axios.get(`${API_URL}/favorites`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      favorites.value = data.map((f: any) => f.id)
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch favorites'
      throw err
    }
  }

  // Notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token')
      const { data } = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      notifications.value = data
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch notifications'
      throw err
    }
  }

  const addNotification = (notification: any) => {
    notifications.value.unshift(notification)
  }

  // Theme & Language
  const setTheme = (newTheme: 'light' | 'dark') => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
  }

  const setLanguage = (newLanguage: 'en' | 'es') => {
    language.value = newLanguage
    localStorage.setItem('language', newLanguage)
  }

  const loadTheme = () => {
    const saved = localStorage.getItem('theme')
    if (saved) theme.value = saved as any
  }

  const loadLanguage = () => {
    const saved = localStorage.getItem('language')
    if (saved) language.value = saved as any
  }

  // Reviews
  const addReview = async (fighterId: string, rating: number, reviewText: string) => {
    try {
      const token = localStorage.getItem('token')
      const { data } = await axios.post(`${API_URL}/reviews`, {
        fighter_id: fighterId,
        rating,
        review_text: reviewText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      return data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to add review'
      throw err
    }
  }

  return {
    // State
    user,
    theme,
    language,
    fighters,
    articles,
    favorites,
    notifications,
    isLoading,
    error,
    isAuthenticated,

    // Auth
    signup,
    login,
    socialLogin,
    logout,
    checkAuth,

    // Fighters
    fetchFighters,
    getFighterById,
    createFighter,

    // Articles
    fetchArticles,
    getArticleBySlug,

    // Favorites
    addFavorite,
    removeFavorite,
    fetchFavorites,

    // Notifications
    fetchNotifications,
    addNotification,

    // Theme & Language
    setTheme,
    setLanguage,
    loadTheme,
    loadLanguage,

    // Reviews
    addReview
  }
})
