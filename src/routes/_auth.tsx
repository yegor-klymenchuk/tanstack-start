import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

export type User = {
  id: string
  name: string
  email: string
}

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
})

export const Route = createFileRoute('/_auth')({
  beforeLoad: async () => {
    const session = await new Promise<User | null>((resolve) => {
      resolve({
        id: '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
      })
    })

    if (!session) {
      throw redirect({ to: '/' })
    }

    return { session }
  },
})
