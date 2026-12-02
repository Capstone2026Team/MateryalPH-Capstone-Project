import { createContext } from 'react'
import type { useNavigationUpdates } from '@materyalph/web-ui'

export const AdminNavigationCounts = createContext<ReturnType<typeof useNavigationUpdates>>(null)
