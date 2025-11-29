import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/demo/start/ssr/static')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Outlet />
  )
}
