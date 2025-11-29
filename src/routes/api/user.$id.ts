import { createFileRoute } from '@tanstack/react-router'
import { users } from './user'
import { json } from '@tanstack/react-start'
import { z } from 'zod'


export const UpdateUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

export const Route = createFileRoute('/api/user/$id')({
  server: {
    handlers: {
      GET: ({ params }) => {
        const user = users.find((user) => user.id === params.id)

        if (!user) {
          return new Response('User not found', {
            status: 404,
          })
        }

        return json(user)
      },

      PUT: async ({ request, params }) => {
        const data = await request.json()

        const validatedData = UpdateUserSchema.parse(data)

        const user = users.find((user) => user.id === params.id)

        if (!user) {
          return new Response('User not found', {
            status: 404,
          })
        }

        user.name = validatedData.name
        user.email = validatedData.email

        return json(user)
      },
    },
  },
})
