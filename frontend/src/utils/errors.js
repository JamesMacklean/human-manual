export function getErrorMessage(data) {
  if (!data) {
    return 'An unknown error occurred'
  }
  if (typeof data === 'string') {
    return data
  }

  const messages = []
  Object.values(data).forEach((value) => {
    if (Array.isArray(value)) {
      messages.push(...value)
    } else if (typeof value === 'string') {
      messages.push(value)
    }
  })

  return messages.join(', ') || 'An unknown error occurred'
}
