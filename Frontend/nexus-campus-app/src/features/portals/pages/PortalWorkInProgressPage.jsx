import { getTheme } from '../../../shared/theme.js'

export default function PortalWorkInProgressPage({ mode = 'dark', name = 'there', theme: themeOverrides }) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <main
      data-mode={mode}
      className={`grid min-h-screen place-items-center px-6 text-center ${theme.pageBackground} ${theme.pageText}`}
    >
      <div>
        <p className={`text-2xl font-semibold ${theme.textPrimary}`}>Hello, {name}</p>
        <h1 className={`mt-3 text-lg ${theme.textBody}`}>Work in progress</h1>
      </div>
    </main>
  )
}
