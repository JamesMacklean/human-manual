export function getDisplayName(account) {
  if (!account) {
    return ''
  }
  return account.username || account.first_name || ''
}
