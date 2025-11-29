import { createFileRoute } from '@tanstack/react-router'
import { User } from '@/routes/_auth'
import { z } from 'zod'
import { json } from '@tanstack/react-start'

export const users: User[] = []

export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

export const Route = createFileRoute('/api/user')({
  server: {
    handlers: {
      GET: () => {
        return json(users)
      },

      POST: async ({ request }) => {
        const data = await request.json()

        const validatedData = CreateUserSchema.parse(data)

        const user: User = {
          id: (users.length + 1).toString(),
          name: validatedData.name,
          email: validatedData.email,
        }

        users.push(user)

        return json(user)
      },
    },
  },
})
