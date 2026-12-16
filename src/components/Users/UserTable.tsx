import { useState } from 'react'
import {
  LuSearch,
  LuShieldCheck,
  LuUserRound,
  LuChevronLeft,
  LuChevronRight
} from 'react-icons/lu'

import type { AppUser } from '@/types/user'

interface Props {
  users: AppUser[]
}

export default function UserTable({ users }: Props) {

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const perPage = 5

  // SEARCH USERS
  const filtered = users.filter(user => {
    const role = user.is_admin ? 'Administrator' : 'Regular User'

    return [
      user.full_name,
      user.email,
      role
    ].some(value =>
      value.toLowerCase().includes(search.trim().toLowerCase())
    )
  })

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / perPage)
  )

  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * perPage
  const displayed = filtered.slice(start, start + perPage)

  return (
    <div className="directory-card">

      {/* SEARCH BAR */}
      <div className="directory-toolbar">

        <div className="search-box">
          <LuSearch />

          <input
            type="search"
            placeholder="Search name, email or role..."
            aria-label="Search users"
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <span className="record-count">
          {filtered.length} Users
        </span>

      </div>

      {/* USERS TABLE */}
      <div className="table-wrapper">

        <table className="directory-table">

          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Account Role</th>
            </tr>
          </thead>

          <tbody>

            {displayed.map(user => (

              <tr key={user.id}>

                <td>
                  <div className="table-person">

                    <div className="table-avatar">
                      {user.full_name
                        .trim()
                        .split(/\s+/)
                        .map(name => name.charAt(0))
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    {user.full_name}

                  </div>
                </td>

                <td>{user.email}</td>

                <td>
                  {user.is_admin ? (

                    <span className="role-badge admin-role">
                      <LuShieldCheck />
                      Administrator
                    </span>

                  ) : (

                    <span className="role-badge regular-role">
                      <LuUserRound />
                      Regular User
                    </span>

                  )}
                </td>

              </tr>

            ))}

            {displayed.length === 0 && (
              <tr>
                <td colSpan={3} className="no-results">
                  No users found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}
      <div className="pagination">

        <p>
          Showing {filtered.length ? start + 1 : 0}–
          {Math.min(start + perPage, filtered.length)} of{' '}
          {filtered.length} users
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