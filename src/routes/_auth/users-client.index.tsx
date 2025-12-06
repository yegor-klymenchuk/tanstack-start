import { createFileRoute, Link } from '@tanstack/react-router'

import { seo } from '../../utils/seo'
import axios from 'axios'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useAppForm } from '@/hooks/demo.form'
import { z } from 'zod'

export type User = {
  id: string
  name: string
  email: string
}

const CreateUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

type CreateUserForm = z.infer<typeof CreateUserFormSchema>

export const Route = createFileRoute('/_auth/users-client/')({
  component: RouteComponent,
  notFoundComponent: () => {
    return <div>User not found</div>
  },
  head: () => {
    return {
      meta: seo({
        title: 'Users Client',
      }),
    }
  },
})

function RouteComponent() {
  const context = Route.useRouteContext()

  const getUsersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () =>
      axios
        .get<User[]>(`http://localhost:3000/api/user`)
        .then((res) => res.data),
  })

  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserForm) =>
      fetch('http://localhost:3000/api/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      }).then((res) => res.json()),
    onSuccess: () => {
      context.queryClient.invalidateQueries({ queryKey: ['users'] })
      form.reset()
    },
  })

  const form = useAppForm({
    defaultValues: {
      name: '',
      email: '',
    },
    validators: {
      onSubmit: CreateUserFormSchema,
    },
    onSubmit: async ({ value }) => {
      createUserMutation.mutate(value)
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
          Users Client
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
          {getUsersQuery.isLoading ? (
            <div>Loading...</div>
          ) : getUsersQuery.isError ? (
            <div>Error: {getUsersQuery.error.message}</div>
          ) : getUsersQuery.data?.length === 0 ? (
            <div>No users found</div>
          ) : (
            getUsersQuery.data?.map((user) => (
              <li
                key={user.id}
                className="block bg-white/10 border border-white/20 rounded-lg p-4 backdrop-blur-sm shadow-md hover:bg-white/20 transition-colors"
              >
                <Link to="/users-client/$id" params={{ id: user.id }}>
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
