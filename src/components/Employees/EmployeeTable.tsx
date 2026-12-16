import { useState } from 'react'
import {
  LuSearch,
  LuPencil,
  LuTrash2,
  LuChevronLeft,
  LuChevronRight
} from 'react-icons/lu'
import type { Employee } from '@/types/employee'

interface Props {
  employees: Employee[]
  isAdmin: boolean
  onEdit: (employee: Employee) => void
  onDelete: (id: string) => void
}

export default function EmployeeTable({
  employees,
  isAdmin,
  onEdit,
  onDelete
}: Props) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const perPage = 5

  const filtered = employees.filter(emp =>
    [
      emp.f_name,
      emp.m_name,
      emp.l_name,
      emp.ext_name,
      `${emp.f_name} ${emp.l_name}`,
      ...(isAdmin ? [emp.email, emp.phone] : [])
    ].some(value =>
      value?.toLowerCase().includes(search.trim().toLowerCase())
    )
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * perPage

  const displayed = filtered.slice(start, start + perPage)

  return (
    <div className="directory-card">

      <div className="directory-toolbar">
        <div className="search-box">
          <LuSearch />

          <input
            type="search"
            placeholder="Search employees..."
            aria-label="Search employees"
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <span className="record-count">
          {filtered.length} Employees
        </span>
      </div>

      <div className="table-wrapper">
        <table className="directory-table">
          <thead>
            <tr>
              <th>First Name</th>
              <th>Middle Name</th>
              <th>Last Name</th>
              <th>Ext. Name</th>

              {isAdmin && (
                <>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Created</th>
                  <th>ID</th>
                </>
              )}

              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {displayed.map(emp => (
              <tr key={emp.id}>
                <td>
                  <div className="table-person">
                    <div className="table-avatar">
                      {emp.f_name.charAt(0)}
                      {emp.l_name.charAt(0)}
                    </div>

                    {emp.f_name}
                  </div>
                </td>

                <td>{emp.m_name || '—'}</td>
                <td>{emp.l_name}</td>
                <td>{emp.ext_name || '—'}</td>

                {isAdmin && (
                  <>
                    <td>{emp.email}</td>
                    <td>{emp.phone}</td>
                    <td>
                      {emp.created_at
                        ? new Date(emp.created_at).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="employee-id">
                      {emp.id}
                    </td>
                  </>
                )}

                <td>
                  <div className="action-buttons">
                    <button
                      className="edit-btn"
                      onClick={() => onEdit(emp)}
                    >
                      <LuPencil /> Update
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => onDelete(emp.id)}
                    >
                      <LuTrash2 /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {displayed.length === 0 && (
              <tr>
                <td
                  colSpan={isAdmin ? 9 : 5}
                  className="no-results"
                >
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <p>
          Showing {filtered.length ? start + 1 : 0}–
          {Math.min(start + perPage, filtered.length)} of{' '}
          {filtered.length} employees
        </p>

        <div className="page-buttons">
          <button
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <LuChevronLeft />
          </button>

          <span>{currentPage}</span>

          <button
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <LuChevronRight />
          </button>
        </div>
      </div>
    </div>
  )
}