import { requireAdmin } from '@/lib/auth'
import { getShopClaimsForAdmin } from '@/lib/actions'
import { Badge } from '@/components/ui/badge'
import ShopClaimCard from '@/components/admin/shop-claim-card'

export default async function ShopClaimsModeration() {
  await requireAdmin()
  const allClaims = await getShopClaimsForAdmin()

  const pendingClaims = allClaims.filter((claim) => claim.status === 'pending')
  const approvedClaims = allClaims.filter((claim) => claim.status === 'approved')
  const rejectedClaims = allClaims.filter((claim) => claim.status === 'rejected')

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-black tracking-tight text-gray-900">Shop Claim Moderation</h1>
        <p className="text-gray-600 mt-2">Review and manage shop ownership claims</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-orange-50 rounded-lg p-4 border-2 border-orange-200">
          <p className="text-sm font-medium text-orange-800">Pending Review</p>
          <p className="text-3xl font-bold text-orange-600 mt-1">{pendingClaims.length}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
          <p className="text-sm font-medium text-green-800">Approved</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{approvedClaims.length}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200">
          <p className="text-sm font-medium text-red-800">Rejected</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{rejectedClaims.length}</p>
        </div>
      </div>

      {/* Pending */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Pending Review</h2>
          <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
            {pendingClaims.length}
          </Badge>
        </div>

        {pendingClaims.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
            <p className="text-gray-500">No pending claims</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pendingClaims.map((claim) => (
              <ShopClaimCard key={claim.id} claim={claim} />
            ))}
          </div>
        )}
      </section>

      {/* Approved */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Approved Claims</h2>
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
            {approvedClaims.length}
          </Badge>
        </div>

        {approvedClaims.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
            <p className="text-gray-500">No approved claims yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvedClaims.map((claim) => (
              <div key={claim.id} className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-lg">{claim.shop?.name ?? `Shop #${claim.shop_id}`}</h3>
                  <Badge className="bg-green-500 text-white">Approved</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-2">{claim.shop?.location}</p>
                <p className="text-xs text-gray-400">Owner: {claim.claimant?.username ?? 'Unknown user'}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rejected */}
      {rejectedClaims.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Rejected Claims</h2>
            <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
              {rejectedClaims.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rejectedClaims.map((claim) => (
              <div key={claim.id} className="bg-white rounded-lg p-4 border border-gray-200 opacity-70">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-lg">{claim.shop?.name ?? `Shop #${claim.shop_id}`}</h3>
                  <Badge variant="destructive">Rejected</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-2">{claim.shop?.location}</p>
                <p className="text-xs text-gray-400">Claimed by: {claim.claimant?.username ?? 'Unknown user'}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
