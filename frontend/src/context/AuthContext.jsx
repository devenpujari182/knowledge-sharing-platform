import { createContext, useContext, useState, useCallback } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('kp_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('kp_token', data.token)
      localStorage.setItem('kp_user', JSON.stringify(data.user))
      setUser(data.user)
      toast.success(`Welcome back, ${data.user.username}!`)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      toast.error(msg)
      return { success: false, message: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const signup = useCallback(async (username, email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/signup', { username, email, password })
      localStorage.setItem('kp_token', data.token)
      localStorage.setItem('kp_user', JSON.stringify(data.user))
      setUser(data.user)
      toast.success('Account created! Welcome aboard 🎉')
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed'
      toast.error(msg)
      return { success: false, message: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('kp_token')
    localStorage.removeItem('kp_user')
    setUser(null)
    toast.success('Logged out successfully.')
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
