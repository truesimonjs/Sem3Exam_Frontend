async function submitLogin() {
  this.isLoading = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    const token = await fetchLogin(this.credentials)
    localStorage.setItem('stromAlertToken', token)
    window.dispatchEvent(new Event('auth-state-changed'))
    await this.$router.push('/')
  } catch (error) {
    if (error.response && error.response.status === 401) {
      this.loginMessage = 'Ugyldig brugernavn eller adgangskode.'
    } else {
      this.loginMessage = 'Der opstod en fejl. Prøv igen senere.'
    }
  } finally {
    this.isLoading = false
  }
}
