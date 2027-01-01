import { useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import { downloadTimetableTemplate, parseTimetableWorkbook } from '../data/timetableStore.js'

export default function TimetableImportPanel({ scheduleData, onImport }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [replaceConfirmed, setReplaceConfirmed] = useState(false)

  async function validateWorkbook(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setPreview(null)
    if (!file) {
      setError('Choose a timetable workbook first.')
      return
    }

    setIsParsing(true)
    try {
      setPreview(await parseTimetableWorkbook(file))
      setReplaceConfirmed(false)
    } catch (parseError) {
      setError(parseError.message)
    } finally {
      setIsParsing(false)
    }
  }

  async function handleTemplateDownload() {
    setError('')
    try {
      await downloadTimetableTemplate()
    } catch (downloadError) {
      setError(downloadError.message)
    }
  }

  function publishWorkbook() {
    setError('')
    setNotice('')
    if (!preview) {
      setError('Validate a workbook before publishing it.')
      return
    }
    if (scheduleData && !replaceConfirmed) {
      setError('Confirm that you want to replace the current timetable for this institute.')
      return
    }
    try {
      onImport(preview)
      setNotice('Timetable published to the student, teacher, and batch coordinator demo portals.')
      setFile(null)
      setPreview(null)
      setReplaceConfirmed(false)
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  return (
    <section className={`rounded-3xl p-5 shadow-sm sm:p-7 ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textAccent}`}>Schedule management</p>
          <h2 className="mt-2 text-xl font-semibold">Import timetable and student roster</h2>
          <p className={`mt-2 max-w-3xl text-sm leading-6 ${workspaceStyles.textMuted}`}>
            Upload the institute workbook to populate role-specific class, exam, and student views. Preview and validate it before replacing the active demo schedule.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleTemplateDownload()}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${workspaceStyles.secondaryButton}`}
        >
          Download Excel template
        </button>
      </div>

      <div className={`mt-5 grid gap-4 rounded-2xl p-4 sm:grid-cols-3 ${workspaceStyles.subtleSurface}`}>
        {[
          ['Classes', 'One row per class or lab, with instructor and room.'],
          ['Exams', 'Exam date, subject, room, and assigned invigilator.'],
          ['Students', 'Student sign-in email mapped to program and section.'],
        ].map(([title, description]) => (
          <div key={title}>
            <p className="text-sm font-semibold">{title}</p>
            <p className={`mt-1 text-xs leading-5 ${workspaceStyles.textMuted}`}>{description}</p>
          </div>
        ))}
      </div>

      <form onSubmit={validateWorkbook} className="mt-5 flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 text-sm font-medium sm:min-w-72">
          Excel workbook (.xlsx or .xls, up to 5 MB)
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null)
              setPreview(null)
              setError('')
              setNotice('')
            }}
            className={`${workspaceStyles.input} file:mr-4 file:rounded-lg file:border-0 file:bg-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-foreground`}
          />
        </label>
        <button
          type="submit"
          disabled={isParsing}
          className={`rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.primaryButton}`}
        >
          {isParsing ? 'Validating…' : 'Validate and preview'}
        </button>
      </form>

      {error && (
        <pre role="alert" className="mt-4 whitespace-pre-wrap rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800">{error}</pre>
      )}
      {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">{notice}</p>}

      {scheduleData && (
        <p className={`mt-4 text-sm ${workspaceStyles.textMuted}`}>
          Active workbook: <span className={`font-medium ${workspaceStyles.textBody}`}>{scheduleData.fileName}</span>
          {' · '}{scheduleData.classes.length} classes · {scheduleData.exams.length} exams · {scheduleData.students.length} students
          {' · Imported '}{new Date(scheduleData.importedAt).toLocaleString()}
        </p>
      )}

      {preview && (
        <div className={`mt-5 rounded-2xl border p-4 sm:p-5 ${workspaceStyles.border}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">Workbook preview</h3>
              <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
                {preview.classes.length} classes · {preview.exams.length} exams · {preview.students.length} student mappings
              </p>
            </div>
            <button
              type="button"
              onClick={publishWorkbook}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${workspaceStyles.primaryButton}`}
            >
              Publish timetable
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className={workspaceStyles.subtleSurface}>
                  {['Day', 'Time', 'Program / section', 'Subject', 'Teacher', 'Room'].map((heading) => (
                    <th key={heading} scope="col" className={`border px-3 py-2.5 font-semibold ${workspaceStyles.border}`}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.classes.slice(0, 5).map((lesson) => (
                  <tr key={lesson.id}>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][lesson.day - 1]}</td>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{lesson.start}–{lesson.end}</td>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{lesson.program} · {lesson.section}</td>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{lesson.subject}</td>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{lesson.teacherName}</td>
                    <td className={`border px-3 py-2.5 ${workspaceStyles.border}`}>{lesson.building} · {lesson.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.classes.length > 5 && (
              <p className={`mt-2 text-xs ${workspaceStyles.textMuted}`}>Showing 5 of {preview.classes.length} class rows.</p>
            )}
          </div>

          {scheduleData && (
            <label className={`mt-4 flex items-start gap-2 text-sm ${workspaceStyles.textBody}`}>
              <input
                type="checkbox"
                checked={replaceConfirmed}
                onChange={(event) => setReplaceConfirmed(event.target.checked)}
                className="mt-1 accent-primary"
              />
              Replace the current institute timetable and roster with this workbook.
            </label>
          )}
          <p className={`mt-4 text-xs leading-5 ${workspaceStyles.textMuted}`}>
            Demo mode: the workbook is stored in this browser for this institute only. It is not uploaded to the API.
          </p>
        </div>
      )}
    </section>
  )
}
