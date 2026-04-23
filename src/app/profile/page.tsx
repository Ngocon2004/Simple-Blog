import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return <div className="p-8 text-center">Không tìm thấy thông tin hồ sơ.</div>
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Thông tin cá nhân</h1>
      <div className="mb-8 flex items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.display_name || ''} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-400">
              {profile.display_name?.charAt(0) || 'U'}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{profile.display_name || 'Người dùng mới'}</h2>
          <p className="text-gray-500">{user.email}</p>
        </div>
      </div>
      <ProfileForm profile={profile} />
    </main>
  )
}
