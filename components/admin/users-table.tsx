'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LuSearch, LuStore, LuShield, LuTriangleAlert } from 'react-icons/lu'
import { updateUserRole } from '@/lib/actions'
import { SUPER_USER_PROFILE_ID } from '@/lib/roles'
import type { ManagedUser } from '@/lib/types'

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'shop_owner', label: 'Shop owner' },
  { value: 'admin', label: 'Admin' },
]

const ROLE_BADGE_STYLES: Record<string, string> = {
  admin: 'bg-red-100 text-red-800 border-red-300',
  shop_owner: 'bg-amber-100 text-amber-800 border-amber-300',
  user: 'bg-gray-100 text-gray-700 border-gray-300',
}

function roleLabel(role: string) {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role
}

interface PendingChange {
  user: ManagedUser
  newRole: string
}

export default function UsersTable({
  users,
  currentProfileId,
}: {
  users: ManagedUser[]
  currentProfileId: number
}) {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (!q) return true
      return u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    })
  }, [users, search, roleFilter])

  const confirmChange = () => {
    if (!pendingChange) return
    const { user, newRole } = pendingChange

    startTransition(async () => {
      try {
        const result = await updateUserRole(user.id, newRole)
        if (result.success) {
          toast.success(result.message)
          setPendingChange(null)
          router.refresh()
        } else {
          toast.error(result.error)
        }
      } catch (error) {
        console.error(error)
        toast.error('Failed to update the role')
      }
    })
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by username or email"
            className="pl-9 bg-white"
          />
        </div>
        <Select
          value={roleFilter}
          onValueChange={(value) => setRoleFilter(value || 'all')}
          items={[{ value: 'all', label: 'All roles' }, ...ROLE_OPTIONS]}
        >
          <SelectTrigger className="bg-white w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLE_OPTIONS.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Joined</th>
              <th className="px-4 py-3 font-semibold">Shop</th>
              <th className="px-4 py-3 font-semibold">Role</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-gray-500">
                  No users match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((user) => {
                const isSelf = user.id === currentProfileId
                const isSuper = user.id === SUPER_USER_PROFILE_ID
                const locked = isSelf || isSuper

                return (
                  <tr key={user.id} className="border-b border-gray-100 last:border-0 align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{user.username}</span>
                        {isSelf && (
                          <Badge variant="outline" className="text-[10px]">
                            You
                          </Badge>
                        )}
                        {isSuper && (
                          <Badge className="bg-zinc-800 text-white text-[10px] gap-1">
                            <LuShield size={10} /> Super user
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {user.shops.length === 0 ? (
                        <span className="text-gray-400">—</span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          {user.shops.map((shop) => (
                            <Link
                              key={shop.id}
                              href={`/shops/${shop.id}`}
                              className="inline-flex items-center gap-1 text-gray-700 hover:underline"
                            >
                              <LuStore size={12} /> {shop.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {locked ? (
                        <Badge variant="outline" className={ROLE_BADGE_STYLES[user.role] ?? ''}>
                          {roleLabel(user.role)}
                        </Badge>
                      ) : (
                        <Select
                          value={user.role}
                          onValueChange={(value) => {
                            if (value && value !== user.role) {
                              setPendingChange({ user, newRole: value })
                            }
                          }}
                          items={ROLE_OPTIONS}
                        >
                          <SelectTrigger size="sm" className="w-36 bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLE_OPTIONS.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                {r.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Showing {filtered.length} of {users.length} users. You can&apos;t change your own role or the super
        user&apos;s.
      </p>

      {/* Confirm dialog */}
      <Dialog open={pendingChange !== null} onOpenChange={(open) => !open && !isPending && setPendingChange(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LuTriangleAlert className="text-amber-600" size={24} />
              Change role?
            </DialogTitle>
            <DialogDescription>
              Change <strong>{pendingChange?.user.username}</strong> from{' '}
              <strong>{roleLabel(pendingChange?.user.role ?? '')}</strong> to{' '}
              <strong>{roleLabel(pendingChange?.newRole ?? '')}</strong>?
              {pendingChange?.newRole === 'admin' && ' Admins can moderate all content and manage users.'}
              {pendingChange?.user.role === 'shop_owner' &&
                pendingChange.user.shops.length > 0 &&
                ' They will lose access to their shop profile, but stay listed as the shop owner.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingChange(null)} disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={confirmChange} disabled={isPending}>
              {isPending ? 'Saving...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
