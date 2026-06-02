const sessionKey = 'baksoKalijogoAdminSession'

export const defaultAdmin = {
  username: 'admin',
  password: 'admin123',
}

export function isAdminLoggedIn() {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey) || 'null')
    return session?.username === defaultAdmin.username && session?.role === 'admin'
  } catch {
    return false
  }
}

export function loginAdmin(username, password) {
  if (username !== defaultAdmin.username || password !== defaultAdmin.password) {
    throw new Error('Username atau password salah.')
  }

  localStorage.setItem(
    sessionKey,
    JSON.stringify({
      username,
      role: 'admin',
      loginAt: new Date().toISOString(),
    }),
  )
}

export function logoutAdmin() {
  localStorage.removeItem(sessionKey)
}
