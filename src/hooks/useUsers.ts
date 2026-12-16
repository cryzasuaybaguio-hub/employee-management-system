import { useCallback,useEffect,useState } from 'react'
import type { AppUser,UserFormValues } from '@/types/user'
import { callEmsFunction } from '@/utils/edgeFunction'
import { notifyTransaction } from '@/utils/notify'
export function useUsers(){
 const [users,setUsers]=useState<AppUser[]>([]);const [loading,setLoading]=useState(true)
 const reload=useCallback(async()=>{try{setUsers(await callEmsFunction<AppUser[]>({action:'user_list'}))}catch(e){notifyTransaction(false,'','Unable to load users: '+(e instanceof Error?e.message:'Unknown error'))}finally{setLoading(false)}},[])
 useEffect(()=>{const timer=setTimeout(reload,0);return ()=>clearTimeout(timer)},[reload])
 const addUser=async(values:UserFormValues)=>{const user=await callEmsFunction<AppUser>({action:'user_invite',values});setUsers(p=>[...p,user]);notifyTransaction(true,'Invitation sent','Failed to send invitation')}
 return {users,loading,addUser}
}
