async function refreshNavbarAuthState() {
  const token = getAuthToken()
  this.isAuthenticated = Boolean(token)
  this.currentUser = null
  if (!token) return

  try {
    const user = await fetchCurrentUser()
    if (
      !user.profile ||
      typeof user.profile.username !== 'string' ||
      typeof user.profile.priceArea !== 'string'
    ) {
      throw new Error('The current-user endpoint returned invalid profile data.')
    }

    this.currentUser = user.profile
  } catch (error) {
    console.error('Unable to load current user for the navbar', error)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('stromAlertToken')
      this.isAuthenticated = false
      if (this.$route.name === 'profil') {
        await this.$router.replace('/login')
      }
    }
  }
}

async function logoutNavbarUser() {
  localStorage.removeItem('stromAlertToken')
  this.isAuthenticated = false
  this.currentUser = null
  window.dispatchEvent(new Event('auth-state-changed'))
  await this.$router.push('/login')
}
