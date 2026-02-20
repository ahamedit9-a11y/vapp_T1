"use server"
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'
export const getUserInfo=async (canRedirect?:boolean) => {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    if (canRedirect) {
      redirect('/login')
    }
   
    return null
  }
  const {data:permissions} = await supabase.from("permissions").select('*').eq("user_id",data.user?.id)

  return {
    user: data.user,
    permissions: permissions?.length ? permissions[0] : null,
    root_id: permissions?.length ? permissions[0].root_id : null
  }
}