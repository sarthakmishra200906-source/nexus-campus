import { useEffect, useState } from 'react'
import {
  loadInstituteTimetable,
  saveInstituteTimetable,
  subscribeToInstituteTimetable,
} from '../data/timetableStore.js'

function readTimetableState(instituteSlug) {
  try {
    return { scheduleData: loadInstituteTimetable(instituteSlug), error: '' }
  } catch (loadError) {
    return { scheduleData: null, error: loadError.message }
  }
}

export default function useInstituteTimetable(instituteSlug) {
  const [state, setState] = useState(() => readTimetableState(instituteSlug))

  useEffect(() => {
    const reload = () => setState(readTimetableState(instituteSlug))
    return subscribeToInstituteTimetable(instituteSlug, reload)
  }, [instituteSlug])

  function importSchedule(data) {
    saveInstituteTimetable(instituteSlug, data)
    setState({ scheduleData: data, error: '' })
  }

  return { ...state, importSchedule }
}
