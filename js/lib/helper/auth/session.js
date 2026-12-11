function clearAuthSession() {
  localStorage.removeItem('stromAlertToken')
  window.dispatchEvent(new Event('auth-state-changed'))
}
