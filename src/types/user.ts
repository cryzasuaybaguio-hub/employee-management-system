export interface AppUser { id:string; full_name:string; email:string; is_admin:boolean }
export type UserFormValues={full_name:string;email:string;is_admin:boolean}
export const USER_FIELDS: {key:'full_name'|'email';label:string}[] = [{key:'full_name',label:'Full Name'},{key:'email',label:'Email'}]
export const EMPTY_USER_FORM:UserFormValues={full_name:'',email:'',is_admin:false}
