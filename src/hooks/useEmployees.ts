import { useCallback, useEffect, useState } from 'react'
import type { Employee, EmployeeFormValues } from '@/types/employee'
import { notifyTransaction } from '@/utils/notify'
import { callEmsFunction } from '@/utils/edgeFunction'
import { useAuth } from '@/auth/AuthProvider'

export function useEmployees() {
 const { profile } = useAuth()
 const [employees,setEmployees] = useState<Employee[]>([])
 const [loading,setLoading] = useState(true)
 const [problem,setProblem]=useState('')
 const reload = useCallback(async () => {
  setLoading(true); setProblem('')
  try { const rows = await callEmsFunction<Employee[]>({ action:'employee_list' }); setEmployees(rows) }
  catch (e) { setProblem((e instanceof Error ? e.message : 'Unknown error')) }
  finally { setLoading(false) }
 },[])
 useEffect(() => { const timer = setTimeout(reload, 0); return () => clearTimeout(timer) },[reload])
 const addEmployee = async (values: EmployeeFormValues) => {
  const row = await callEmsFunction<Employee>({ action:'employee_create', values }); setEmployees(p => [...p,row]); notifyTransaction(true,'Employee added','')
 }
 const updateEmployee = async (id:string, values:EmployeeFormValues) => {
  const row = await callEmsFunction<Employee>({ action:'employee_update', id, values }); setEmployees(p => p.map(x => x.id===id?row:x)); notifyTransaction(true,'Employee updated','')
 }
 const deleteEmployee = async (id:string) => {
  try { await callEmsFunction({ action:'employee_delete',id }); setEmployees(p=>p.filter(x=>x.id!==id)); notifyTransaction(true,'Employee deleted','') }
  catch(e) { notifyTransaction(false,'','Failed to delete employee: '+(e instanceof Error?e.message:'Unknown error')) }
 }
 const migrate = async () => {
  setLoading(true)
  try {
   await callEmsFunction({action:'employee_encrypt_legacy'})
   await reload()
  } catch (e) {
   setProblem(e instanceof Error ? e.message : 'Migration failed')
   setLoading(false)
  }
 }
 return { problem,migrate,reload,employees,loading,isAdmin:!!profile?.is_admin,addEmployee,updateEmployee,deleteEmployee }
}
