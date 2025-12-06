import { Button } from '@/components/ui/button'
import {
  createFileRoute,
  Link,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { posts } from '@/data/posts'

const CreatePostSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string()
})

const getPosts = createServerFn({ method: 'GET' }).handler(async () => {
  return posts
})

const createPost = createServerFn({ method: 'POST' })
  .inputValidator(CreatePostSchema)
  .handler(async ({ data }) => {
    posts.push(data)
    return data
  })

export const Route = createFileRoute('/posts/')({
  validateSearch: z.object({
    page: z.number().optional().default(1),
  }),
  loader: async () => {
    const posts = await getPosts()
    return { posts }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const router = useRouter()
  const search = Route.useSearch()
  const { posts } = Route.useLoaderData()

  const handleNavigate = () => {
    navigate({ to: '.', search: { page: search.page + 1 } })
  }

  const handleCreatePost = async () => {
    await createPost({
      data: {
        id: (posts.length + 1).toString(),
        title: 'New Post',
        body: 'New Body',
      },
    })
    router.invalidate()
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
        <h1 className="text-3xl font-bold mb-6 text-purple-400">Posts</h1>
        <ul className="space-y-3">
          <div className="flex gap-2">
            <Button onClick={handleNavigate}>
              Navigate to Page {search.page + 1}
            </Button>
            <Button onClick={handleCreatePost}>Create Post</Button>
          </div>
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to="/posts/$postId"
                params={{ postId: post.id }}
                className="block bg-white/10 border border-white/20 rounded-lg p-4 backdrop-blur-sm shadow-md hover:bg-white/20 transition-colors"
              >
                <span className="text-lg text-white font-medium">
                  {post.title}
                </span>
                <span className="text-white/60"> - {post.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
