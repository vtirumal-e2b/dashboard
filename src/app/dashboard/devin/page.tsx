import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AUTH_URLS } from '@/configs/urls'
import { getAuthContext } from '@/core/server/auth'
import { resolveUserTeam } from '@/core/server/functions/team/resolve-user-team'
import { DevinOutpostsSetupForm } from '@/features/dashboard/devin/devin-outposts-setup-form'
import { setTeamCookies } from '@/lib/utils/cookies'

export const metadata: Metadata = {
  title: 'Devin Outposts - E2B',
  robots: 'noindex, nofollow',
}

export default async function DevinPage() {
  const authContext = await getAuthContext()

  if (!authContext) {
    redirect(AUTH_URLS.SIGN_IN)
  }

  const team = await resolveUserTeam(
    authContext.user.id,
    authContext.accessToken
  )

  if (!team) {
    redirect(AUTH_URLS.SIGN_OUT)
  }

  await setTeamCookies(team.id, team.slug)

  return (
    <main className="bg-bg flex min-h-dvh justify-center px-4 py-8 md:px-6 md:py-12">
      <div className="flex w-full max-w-3xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="prose-label text-fg-tertiary uppercase">
            Integration setup
          </p>
          <h1 className="text-fg text-2xl font-medium">Devin Outposts</h1>
          <p className="prose-body text-fg-tertiary max-w-2xl">
            Start an E2B sandbox from the Devin Outposts template and run the
            Devin worker with runtime credentials.
          </p>
        </div>

        <DevinOutpostsSetupForm teamSlug={team.slug} />
      </div>
    </main>
  )
}
