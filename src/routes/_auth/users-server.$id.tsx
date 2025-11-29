import { createFileRoute } from '@tanstack/react-router'

import { seo } from '../../utils/seo'
import axios from 'axios'
import { useAppForm } from '@/hooks/demo.form'
import { z } from 'zod'
import { createServerFn } from '@tanstack/react-start'
import { useRouter } from '@tanstack/react-router'

export type User = {
  id: string
  name: string
  email: string
}

const UpdateUserFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email('Invalid email address'),
})

const updateUser = createServerFn({ method: 'POST' })
  .inputValidator(UpdateUserFormSchema.extend({ id: z.string() }))
  .handler(async ({ data }) => {
    const response = await axios.put<User>(
      `http://localhost:3000/api/user/${data.id}`,
      data,
    )
    return response.data
  })

export const Route = createFileRoute('/_auth/users-server/$id')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const response = await axios.get<User>(
      `http://localhost:3000/api/user/${params.id}`,
    )
    return { user: response.data }
  },
  notFoundComponent: () => {
    return <div>User not found</div>
  },
  errorComponent: ({ error }) => {
    return <div>Error: {error.message}</div>
  },
  head: ({ loaderData }) => {
    return {
      meta: seo({
        title: loaderData?.user?.name ?? 'User not found',
      }),
    }
  },
})

function RouteComponent() {
  const router = useRouter()
  const { user } = Route.useLoaderData()

  const form = useAppForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
    validators: {
      onSubmit: UpdateUserFormSchema,
    },
    onSubmit: async ({ value }) => {
      await updateUser({ data: { ...value, id: user?.id } })
      router.invalidate()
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
          User - {user?.name}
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
                {user?.id}
              </span>
            </div>
            <div>
              <span className="text-white/60">Name: </span>
              <span className="text-white font-medium">
                {user?.name}
              </span>
            </div>
            <div>
              <span className="text-white/60">Email: </span>
              <span className="text-white font-medium">
                {user?.email}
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
          </div>
        </form>
      </div>
    </div>
  )
}
