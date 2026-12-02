import type { ReactNode } from 'react'
import { useNavigationUpdates } from '@materyalph/web-ui'
import { AdminNavigationCounts } from '../lib/admin-navigation-counts'

export function AdminNavigationProvider({ basePath, children }: { basePath: string; children: ReactNode }) {
  const counts = useNavigationUpdates({ basePath, audience: 'admin' })
  return <AdminNavigationCounts.Provider value={counts}>{children}</AdminNavigationCounts.Provider>
}
