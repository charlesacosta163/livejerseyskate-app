import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { TbBinoculars, TbBrandGoogleMaps } from 'react-icons/tb'
import { LuGlobe, LuStore } from 'react-icons/lu'
import { getAllShops, getShopClaimContext } from '@/lib/actions'
import { getClaimButtonState } from '@/lib/shop-claims'
import ClaimShopButton from '@/components/main/claim-shop-button'

const ShopsPage = async () => {
  const [shops, claimContext] = await Promise.all([getAllShops(), getShopClaimContext()])

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tighter text-[#431b07]">
          Shops Catalog
        </h1>
        <p className="text-gray-400 font-medium text-sm">
          Support your local skate shops across New Jersey.
        </p>
      </section>

      {shops.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-[25px]">
          <p className="text-gray-400 text-lg">No shops listed yet.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shops.map((shop) => (
            <div key={shop.id} className="rounded-[25px] bg-white flex flex-col gap-3 p-4">
              <div className="flex items-center gap-4">
                {shop.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shop.logo_url}
                    alt={`${shop.name} logo`}
                    className="size-16 rounded-xl object-contain bg-gray-50 p-1"
                  />
                ) : (
                  <div className="size-16 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300">
                    <LuStore size={28} />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight">{shop.name}</span>
                  <span className="text-sm text-gray-500">{shop.location}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/shops/${shop.id}`} className="flex-1">
                  <Button className="w-full border-[#9A4312] border-2 bg-white text-[#9A4312] hover:bg-[#9A4312] hover:text-white font-bold">
                    <TbBinoculars className="inline" /> View Shop
                  </Button>
                </Link>
                {shop.website_url && (
                  <Link href={shop.website_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="font-bold" aria-label="Website">
                      <LuGlobe className="inline" />
                    </Button>
                  </Link>
                )}
                {shop.google_maps_url && (
                  <Link href={shop.google_maps_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="font-bold" aria-label="Open in Google Maps">
                      <TbBrandGoogleMaps className="inline" />
                    </Button>
                  </Link>
                )}

                <ClaimShopButton shopId={shop.id} state={getClaimButtonState(shop, claimContext)} />
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export default ShopsPage
