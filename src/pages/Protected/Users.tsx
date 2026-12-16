import {useState} from 'react'
import {Button,HStack,Heading,Spinner,Stack} from '@chakra-ui/react'
import {LuPlus} from 'react-icons/lu'
import UserFormDialog from '@/components/Authentication/dialogs/UserFormDialog'
import UserTable from '@/components/Users/UserTable'
import {useUsers} from '@/hooks/useUsers'
export default function Users(){
 const {users,loading,addUser}=useUsers();const [dialogOpen,setDialogOpen]=useState(false)
 return <Stack w='100%' gap='1.25rem'><HStack justify='space-between'><Heading fontSize='1.5rem'>Users</Heading><Button size='sm' onClick={()=>setDialogOpen(true)}><LuPlus/> Invite User</Button></HStack>
 {loading?<Spinner/>:<UserTable users={users}/>}
 {dialogOpen&&<UserFormDialog open={dialogOpen} user={null} onClose={()=>setDialogOpen(false)} onSubmit={addUser}/>}</Stack>
}
