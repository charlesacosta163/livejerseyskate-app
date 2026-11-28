import { requireAdmin } from '@/lib/auth'
import { getAllUsersForAdmin } from '@/lib/actions'
import UsersTable from '@/components/admin/users-table'

export default async function ManageUsersPage() {
  const adminProfile = await requireAdmin()
  const users = await getAllUsersForAdmin()

  const admins = users.filter((u) => u.role === 'admin').length
  const shopOwners = users.filter((u) => u.role === 'shop_owner').length

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-black tracking-tight text-gray-900">Manage Users</h1>
        <p className="text-gray-600 mt-2">View everyone on the platform and change their roles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Users</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{users.length}</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-4 border-2 border-amber-200">
          <p className="text-sm font-medium text-amber-800">Shop Owners</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{shopOwners}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200">
          <p className="text-sm font-medium text-red-800">Admins</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{admins}</p>
        </div>
      </div>

      <UsersTable users={users} currentProfileId={adminProfile.id} />
    </div>
  )
}
