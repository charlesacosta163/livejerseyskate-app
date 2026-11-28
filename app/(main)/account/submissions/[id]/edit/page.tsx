import React from 'react'
import { getSkateSpotById } from '@/lib/actions'
import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/supabase/user-actions'
import EditSpotForm from '@/components/forms/edit-spot-form'
import Link from 'next/link'
import { LuArrowLeft } from 'react-icons/lu'

interface EditSpotPageProps {
  params: Promise<{ id: string }>
}

const EditSpotPage = async ({ params }: EditSpotPageProps) => {
  const { id } = await params
  const currentUser = await getCurrentUser()
  
  if (!currentUser) {
    redirect('/auth/login')
  }

  const spot = await getSkateSpotById(Number(id))

  if (!spot) {
    notFound()
  }

  // Verify ownership
  if (spot.user_id !== currentUser.id) {
    redirect('/account/submissions')
  }

  return (
    <main className='flex-1 flex flex-col gap-4 w-full max-w-3xl'>
      <Link 
        href="/account/submissions" 
        className="text-[#9A4312] hover:underline text-sm font-medium inline-block"
      >
        <LuArrowLeft className="inline" /> Back to Submissions
      </Link>

      <div>
        <h1 className="text-3xl font-black tracking-tighter text-[#431b07]">
          Edit Spot
        </h1>
        <p className="text-gray-600 text-sm mt-2">
          Update the details of your skate spot submission.
        </p>
      </div>

      <EditSpotForm spot={spot} />
    </main>
  )
}

export default EditSpotPage
