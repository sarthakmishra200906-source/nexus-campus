import { useState } from 'react'
import TeacherPortalPage from '../../teacher/pages/TeacherPortalPage.jsx'
import CoordinatorManagementPortal from './CoordinatorManagementPortal.jsx'

export default function BatchCoordinatorPortalPage({
  mode = 'light',
  onModeChange,
  scheduleData = null,
  timetableError = '',
}) {
  const [activeWorkspace, setActiveWorkspace] = useState('coordinator')

  if (activeWorkspace === 'teaching') {
    return (
      <TeacherPortalPage
        isBatchCoordinator
        onSwitchWorkspace={() => setActiveWorkspace('coordinator')}
        mode={mode}
        onModeChange={onModeChange}
        scheduleData={scheduleData}
        timetableError={timetableError}
      />
    )
  }

  return (
    <CoordinatorManagementPortal
      onSwitchToTeaching={() => setActiveWorkspace('teaching')}
      mode={mode}
      onModeChange={onModeChange}
      scheduleData={scheduleData}
      timetableError={timetableError}
    />
  )
}
