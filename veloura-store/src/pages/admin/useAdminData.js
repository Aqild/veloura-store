import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ADMIN_KEY } from '../../api'

// Loads a list from the admin API. If the admin session has expired, goes back to the login page.
export default function useAdminData(path) {
  const nav = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => api(path, { admin: true }).then(setData).catch((e) => {
    if (e.status === 401) { localStorage.removeItem(ADMIN_KEY); nav('/admin/login') } else setError(e.message)
  }), [path])
  useEffect(() => { load() }, [load])
  return { data, error, reload: load, setData }
}

export const matches = (row, q, fields) => !q || fields.some((f) => String(row[f] ?? '').toLowerCase().includes(q.toLowerCase()))
