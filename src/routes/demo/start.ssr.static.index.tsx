import { createFileRoute, Link } from '@tanstack/react-router'
import axios from 'axios'

import { createServerFn } from '@tanstack/react-start'

export type User = {
  id: number
  name: string
  email: string
}

const getUsers = createServerFn({ method: 'GET' }).handler(async () => {
  console.info('Fetching users...')
  const res = await axios.get<Array<User>>(
    'https://jsonplaceholder.typicode.com/users',
  )

  return res.data
    .slice(0, 10)
    .map((u) => ({ id: u.id, name: u.name, email: u.email }))
})

export const Route = createFileRoute('/demo/start/ssr/static/')({
  component: RouteComponent,
  loader: async () => await getUsers(),
})

function RouteComponent() {
  const users = Route.useLoaderData()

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
          Static - Users
        </h1>
        <ul className="space-y-3">
          {users.map((user) => (
            <li key={user.id}>
              <Link
                to="/demo/start/ssr/static/$id"
                params={{ id: user.id.toString() }}
                className="block bg-white/10 border border-white/20 rounded-lg p-4 backdrop-blur-sm shadow-md hover:bg-white/20 transition-colors"
              >
                <span className="text-lg text-white font-medium">
                  {user.name}
                </span>
                <span className="text-white/60"> - {user.email}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
