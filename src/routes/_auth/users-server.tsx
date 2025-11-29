import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/users-server')({
  component: () => <Outlet />,
})
