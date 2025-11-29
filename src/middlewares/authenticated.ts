import { createMiddleware, createServerFn } from '@tanstack/react-start'

const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  return null
})

export const authenticated = createMiddleware().server(async ({ next }) => {
  const session = await getSession()

  if (!session) {
    throw new Error('Unauthorized')
  }

  return next({
    context: {
      session,
    },
  })
})
