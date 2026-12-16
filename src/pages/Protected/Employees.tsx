import { useState } from 'react'
import { Button, HStack, Heading, Spinner, Stack, Text } from '@chakra-ui/react'
import { LuPlus } from 'react-icons/lu'
import EmployeeFormDialog from '@/components/Authentication/dialogs/EmployeeFormDialog'
import EmployeeTable from '@/components/Employees/EmployeeTable'
import { useEmployees } from '@/hooks/useEmployees'
import type { Employee, EmployeeFormValues } from '@/types/employee'
export default function Employees() {
 const {problem,migrate,reload,employees,loading,isAdmin,addEmployee,updateEmployee,deleteEmployee}=useEmployees()
 const [dialogOpen,setDialogOpen]=useState(false); const [selected,setSelected]=useState<Employee|null>(null)
 const handleSubmit=async(values:EmployeeFormValues)=>{if(selected) await updateEmployee(selected.id,values); else await addEmployee(values)}
 return <Stack w='100%' gap='1.25rem'><HStack justify='space-between'><Heading fontSize='1.5rem'>Employees</Heading><Button size='sm' onClick={()=>{setSelected(null);setDialogOpen(true)}}><LuPlus/> Add Employee</Button></HStack>
 {loading?<Spinner/>:problem?<Stack align="start">
 <Text color="fg.error" role="alert">{problem}</Text>
 {isAdmin && problem.startsWith('Plaintext') && <Button onClick={()=>{if(window.confirm('Back up the database and phone key first. Encrypt existing plaintext numbers now?')) void migrate()}}>Encrypt existing phones</Button>}
 <Button variant="outline" onClick={()=>void reload()}>Retry</Button></Stack>:<EmployeeTable employees={employees} isAdmin={isAdmin} onEdit={emp=>{setSelected(emp);setDialogOpen(true)}} onDelete={id=>{if(window.confirm('Delete this employee?')) void deleteEmployee(id)}}/>}
 {dialogOpen&&<EmployeeFormDialog key={selected?.id??'new'} open={dialogOpen} employee={selected} isAdmin={isAdmin} onClose={()=>setDialogOpen(false)} onSubmit={handleSubmit}/>}</Stack>
}
