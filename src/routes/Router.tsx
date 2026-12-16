import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedLayout from '@/components/Layout/ProtectedLayout'
import Login from '@/pages/Authentication/Login'
import SetPassword from '@/pages/Authentication/SetPassword'
import Dashboard from '@/pages/Protected/Dashboard'
import Employees from '@/pages/Protected/Employees'
import Users from '@/pages/Protected/Users'
import RequireAuth from '@/auth/RequireAuth'

export default function Router() {
  return <BrowserRouter>
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route path='/set-password' element={<SetPassword />} />
      <Route element={<RequireAuth />}>
        <Route element={<ProtectedLayout />}>
          <Route path='/' element={<Navigate to='/dashboard' replace />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/employees' element={<Employees />} />
          <Route element={<RequireAuth adminOnly />}>
            <Route path='/users' element={<Users />} />
          </Route>
        </Route>
      </Route>
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  </BrowserRouter>
}
