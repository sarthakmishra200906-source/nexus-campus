import PageLayout from '../../../shared/components/layout/PageLayout.jsx'
import { getTheme } from '../../../shared/theme.js'

export default function TermsAndConditionsPage({ mode = 'dark', theme: themeOverrides }) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <PageLayout mode={mode} theme={theme} eyebrow="Draft for review" title="Terms and conditions">
      <p>
        These starter terms describe expected use of Nexus Campus. Review and update them for your institution before making the service available publicly.
      </p>
      <section>
        <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>Using Nexus Campus</h2>
        <p className="mt-2">
          Use the portal for its intended campus and educational purposes, and follow the policies that apply at your institution.
        </p>
      </section>
      <section>
        <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>Accounts and roles</h2>
        <p className="mt-2">
          Keep your sign-in details private and use the portal role that matches your campus responsibilities. Your institution may provide additional account guidance.
        </p>
      </section>
      <section>
        <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>Respectful use</h2>
        <p className="mt-2">
          Do not use the service to disrupt others, share unauthorized material, or access information that you are not permitted to see.
        </p>
      </section>
      <section>
        <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>Updates</h2>
        <p className="mt-2">
          These terms are a draft and may change as the product and its policies are defined. Add the effective date and official contact details before launch.
        </p>
      </section>
    </PageLayout>
  )
}
