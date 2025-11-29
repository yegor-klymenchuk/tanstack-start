import { createFileRoute } from '@tanstack/react-router'
import axios from 'axios'

import { createServerFn } from '@tanstack/react-start'
import { seo } from '../../utils/seo'

export type User = {
  id: number
  name: string
  email: string
}

const getUser = createServerFn({ method: 'GET' })
  .inputValidator((d: string) => d)
  .handler(async ({ data: userId }) => {
    return axios
      .get<User>('https://jsonplaceholder.typicode.com/users/' + userId)
      .then((d) => ({
        id: d.data.id,
        name: d.data.name,
        email: d.data.email,
      }))
      .catch(() => {
        throw new Error('Failed to fetch user')
      })
  })

export const Route = createFileRoute('/demo/start/ssr/static/$id')({
  component: RouteComponent,
  loader: async ({ params }) => await getUser({ data: params.id }),
  notFoundComponent: () => {
    return <div>User not found</div>
  },
  head: ({ loaderData }) => {
    return {
      meta: seo({
        title: loaderData?.name ?? 'User not found',
        description: loaderData?.email,
      }),
    }
  },
})

function RouteComponent() {
  const user = Route.useLoaderData()

  if ('error' in user) {
    return <div>Failed to fetch user</div>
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
        <div className="space-y-2">
          <h4 className="text-xl font-bold underline">{user.name}</h4>
          <div className="text-sm">{user.email}</div>
        </div>
      </div>
    </div>
  )
}
