import { useState } from 'react'
import TeacherPortalPage from '../../teacher/pages/TeacherPortalPage.jsx'
import CoordinatorManagementPortal from './CoordinatorManagementPortal.jsx'
import useTransitionProgress from '../../../shared/hooks/useTransitionProgress.js'
import { NavigationProgress, PageLoadingPlaceholder } from '../../../shared/components/layout/TransitionFeedback.jsx'

export default function BatchCoordinatorPortalPage({
  mode = 'light',
  onModeChange,
  scheduleData = null,
  timetableError = '',
}) {
  const [activeWorkspace, setActiveWorkspace] = useState('coordinator')
  const { isTransitioning, progress, startTransition } = useTransitionProgress()

  function switchWorkspace(workspace) {
    if (workspace === activeWorkspace) return
    startTransition()
    setActiveWorkspace(workspace)
  }

  return (
    <>
      <NavigationProgress isActive={isTransitioning} progress={progress} label="Loading coordinator workspace" />
      {isTransitioning ? (
        <div className="min-h-screen bg-background px-4 py-8 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <PageLoadingPlaceholder />
          </div>
        </div>
      ) : activeWorkspace === 'teaching' ? (
        <TeacherPortalPage
          isBatchCoordinator
          onSwitchWorkspace={() => switchWorkspace('coordinator')}
          mode={mode}
          onModeChange={onModeChange}
          scheduleData={scheduleData}
          timetableError={timetableError}
        />
      ) : (
        <CoordinatorManagementPortal
          onSwitchToTeaching={() => switchWorkspace('teaching')}
          mode={mode}
          onModeChange={onModeChange}
          scheduleData={scheduleData}
          timetableError={timetableError}
        />
      )}
    </>
  )
}
