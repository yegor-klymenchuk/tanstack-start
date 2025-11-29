import { createFileRoute } from '@tanstack/react-router'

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

const UserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

export const Route = createFileRoute('/_auth/users-client/$id')({
  component: RouteComponent,
  loader: async ({ context, params }) => {
    const user = await context.queryClient.ensureQueryData({
      queryKey: ['users', params.id],
      queryFn: () =>
        axios
          .get<User>(`http://localhost:3000/api/user/${params.id}`)
          .then((res) => res.data),
    })

    return user
  },
  notFoundComponent: () => {
    return <div>User not found</div>
  },
  head: ({ loaderData }) => {
    return {
      meta: seo({
        title: loaderData?.name ?? 'User not found',
      }),
    }
  },
})

function RouteComponent() {
  const params = Route.useParams()
  const context = Route.useRouteContext()

  const userQuery = useQuery({
    queryKey: ['users', params.id],
    queryFn: () =>
      axios
        .get<User>(`http://localhost:3000/api/user/${params.id}`)
        .then((res) => res.data),
  })

  const updateUserMutation = useMutation({
    mutationFn: (data: { name: string; email: string }) =>
      axios
        .put<User>(`http://localhost:3000/api/user/${params.id}`, data)
        .then((res) => res.data),
    onSuccess: () => {
      context.queryClient.invalidateQueries({ queryKey: ['users', params.id] })
      context.queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const form = useAppForm({
    defaultValues: {
      name: userQuery.data?.name || '',
      email: userQuery.data?.email || '',
    },
    validators: {
      onSubmit: UserFormSchema,
    },
    onSubmit: async ({ value }) => {
      await updateUserMutation.mutateAsync(value)
    },
  })

  // Update form when user data loads
  if (
    userQuery.data &&
    form.state.values.name === '' &&
    form.state.values.email === ''
  ) {
    form.setFieldValue('name', userQuery.data.name)
    form.setFieldValue('email', userQuery.data.email)
  }

  if (userQuery.isLoading) {
    return <div>Loading...</div>
  }

  if (userQuery.isError) {
    return <div>Error: {userQuery.error.message}</div>
  }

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
          User - {userQuery.data?.name}
        </h1>

        {/* Current User Info */}
        <div className="mb-8 p-6 bg-white/5 border border-white/10 rounded-lg">
          <h2 className="text-xl font-bold mb-4 text-purple-300">
            Current Information
          </h2>
          <div className="space-y-2">
            <div>
              <span className="text-white/60">ID: </span>
              <span className="text-white font-medium">
                {userQuery.data?.id}
              </span>
            </div>
            <div>
              <span className="text-white/60">Name: </span>
              <span className="text-white font-medium">
                {userQuery.data?.name}
              </span>
            </div>
            <div>
              <span className="text-white/60">Email: </span>
              <span className="text-white font-medium">
                {userQuery.data?.email}
              </span>
            </div>
          </div>
        </div>

        {/* Update User Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="p-6 bg-white/5 border border-white/10 rounded-lg"
        >
          <h2 className="text-xl font-bold mb-4 text-purple-300">
            Update User
          </h2>
          <div className="space-y-4">
            <form.AppField name="name">
              {(field) => <field.TextField label="Name" />}
            </form.AppField>

            <form.AppField name="email">
              {(field) => <field.TextField label="Email" />}
            </form.AppField>

            <form.AppForm>
              <form.SubscribeButton label="Update User" />
            </form.AppForm>

            {updateUserMutation.isSuccess && (
              <div className="text-green-400 text-center">
                User updated successfully!
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
