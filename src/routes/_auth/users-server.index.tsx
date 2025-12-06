import { createFileRoute, Link, useRouter } from '@tanstack/react-router'

import { seo } from '../../utils/seo'
import axios from 'axios'
import { useAppForm } from '@/hooks/demo.form'
import { z } from 'zod'
import { createServerFn } from '@tanstack/react-start'

export type User = {
  id: string
  name: string
  email: string
}

const CreateUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

const createUser = createServerFn({ method: 'POST' })
  .inputValidator(CreateUserFormSchema)
  .handler(async ({ data }) => {
    const response = await axios.post('http://localhost:3000/api/user', data)
    return response.data
  })

export const Route = createFileRoute('/_auth/users-server/')({
  loader: async () => {
    const response = await axios.get<User[]>('http://localhost:3000/api/user')
    return { users: response.data }
  },
  component: RouteComponent,
  notFoundComponent: () => {
    return <div>User not found</div>
  },
  errorComponent: ({ error }) => {
    return <div>Error: {error.message}</div>
  },
  head: () => {
    return {
      meta: seo({
        title: 'Users Server',
      }),
    }
  },
})

function RouteComponent() {
  const router = useRouter()
  const { users } = Route.useLoaderData()

  const form = useAppForm({
    defaultValues: {
      name: '',
      email: '',
    },
    validators: {
      onSubmit: CreateUserFormSchema,
    },
    onSubmit: async ({ value }) => {
      await createUser({ data: value })
      router.invalidate()
      form.reset()
    },
  })

  return (
    <div
      className="flex items-center justify-center min-h-screen bg-linear-to-br from-zinc-800 to-black p-4 text-white"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 20% 60%, #1a1a1a 0%, #0a0a0a 50%, #000000 100%)',
      }}
    >
      <div className="w-full max-w-2xl p-8 rounded-xl backdrop-blur-md bg-black/50 shadow-xl border-8 border-black/10">
        <h1 className="text-3xl font-bold mb-6 text-purple-400">
          Users Server
        </h1>

        {/* Create User Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="mb-8 p-6 bg-white/5 border border-white/10 rounded-lg"
        >
          <h2 className="text-xl font-bold mb-4 text-purple-300">
            Create New User
          </h2>
          <div className="space-y-4">
            <form.AppField name="name">
              {(field) => <field.TextField label="Name" />}
            </form.AppField>

            <form.AppField name="email">
              {(field) => <field.TextField label="Email" />}
            </form.AppField>

            <form.AppForm>
              <form.SubscribeButton label="Create User" />
            </form.AppForm>
          </div>
        </form>

        {/* Users List */}
        <h2 className="text-xl font-bold mb-4 text-purple-300">All Users</h2>
        <ul className="space-y-3">
          {users.length === 0 ? (
            <div>No users found</div>
          ) : (
            users.map((user) => (
              <li
                key={user.id}
                className="block bg-white/10 border border-white/20 rounded-lg p-4 backdrop-blur-sm shadow-md hover:bg-white/20 transition-colors"
              >
                <Link to="/users-server/$id" params={{ id: user.id }}>
                  <span className="text-lg text-white font-medium">
                    {user.name}
                  </span>
                  <span className="text-white/60"> - {user.email}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
