"use server"
import { createClient } from "@/utils/supabase/server";

import { IPersons } from "./types";

import { revalidatePath } from "next/cache";

export const remove = async (id: number | string, isHardDelete: boolean = false) => {
  const supabase = await createClient()
  if (isHardDelete) {
    const res = await supabase.from("persons").delete().eq('Person_id', id)
    revalidatePath('/')
    revalidatePath('/edit')
    return res
  }

  const res = await supabase.from("persons").update({ isArchived: true }).eq('Person_id', id)
  revalidatePath('/')
  revalidatePath('/edit')
  return res
}

export const uploadImage = async (id: number | string, file: any) => {
  const supabase = await createClient()
  const fileExt = file.name.split('.').pop()
  const fileName = `${id}.${fileExt}`
  const filePath = `private/${fileName}`

  const uploadStatus = await supabase
    .storage
    .from('photos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true
    })

  if (uploadStatus.error) {
    console.error("Upload error for bucket 'photos':", uploadStatus.error)
    return { data: null, error: uploadStatus.error }
  }

  const { data } = supabase.storage.from("photos").getPublicUrl(filePath)
  return { data, error: null }
}

export const approve = async (id: number | string) => {
  const supabase = await createClient()
  const res = await supabase.from("persons").update({ isApproved: true }).eq('Person_id', id)
  revalidatePath('/')
  revalidatePath('/edit')
  return res
}
export const update = async (payload: IPersons, id: number | string, isNew: boolean | undefined, photo: FormData | null = null) => {
  const supabase = await createClient()
  console.log("Updating person:", payload);
  if (isNew) {
    // Get the maximum Person_id from the persons table
    const { data: maxData, error: maxError } = await supabase
      .from('persons')
      .select('Person_id')
      .order('Person_id', { ascending: false })
      .limit(1)
      .single()

    if (maxError && maxError.code !== 'PGRST116') {
      // PGRST116 is "no rows returned" which is fine for empty table
      console.error("Error getting max Person_id:", maxError)
      throw Error("Failed to get next ID")
    }

    const maxId = maxData?.Person_id || 0
    payload.Person_id = maxId + 1

    // Set Parent_id to null if undefined
    if (payload.Parent_id === undefined) {
      payload.Parent_id = null
    }

    // Remove fields that should not be sent directly to the persons table
    const { parent, ...dbPayload } = payload as any

    if (photo && photo.get('file')) {
      const { data, error } = await uploadImage(payload.Person_id, photo.get('file'))
      if (error) {
        throw Error(error.message)
      }
      (dbPayload as any).Image = data?.publicUrl
    }

    console.log("Inserting new person with payload:", JSON.stringify(dbPayload, null, 2))
    const res = await supabase
      .from('persons')
      .insert(dbPayload)
      .select()

    if (res.error) {
      console.error("Insert error details:", JSON.stringify(res.error, null, 2))
      throw Error(`Failed to insert: ${res.error.message}`)
    }

    console.log("Insert successful:", res.data)
    revalidatePath('/')
    revalidatePath('/edit')
    return res
  }

  if (photo && photo.get('file')) {
    const { data, error } = await uploadImage(id, photo.get('file'))
    if (error) {
      throw Error(error.message)
    }
    payload.Image = data?.publicUrl
  }
  // Ensure Parent_id is null if undefined
  if (payload.Parent_id === undefined) {
    payload.Parent_id = null
  }

  // Remove fields that should not be sent directly to the persons table
  const { parent, ...dbPayload } = payload as any

  const res = await supabase
    .from('persons')
    .update(dbPayload)
    .eq('Person_id', id)
    .select()

  if (res.error) {
    console.error("Update error details:", JSON.stringify(res.error, null, 2))
    throw Error(`Failed to update: ${res.error.message}`)
  }

  console.log("Update successful:", res.data)
  revalidatePath('/')
  revalidatePath('/edit')
  return res
}

const buildTree = (persons: IPersons[], parentId: number | null, rootId: number | null = null) => {

  return persons
    .filter((person) => rootId != null ? person.Parent_id === rootId : person.Parent_id === parentId)
    .map((person) => ({
      id: person.Person_id,
      label: person.Person_Name,
      sex: person.Sex,
      generation: person.Generation_Level,
      seq: person.seq,
      parent_id: person.Parent_id,
      image: person.Image,
      isArchived: person.isArchived,
      isApproved: person.isApproved,
      isAlive: person.isAlive,
      whatsapp: person.whatsapp,
      email: person.email,
      residence: person.residence,
      occupation: person.occupation,
      BID: person.BID,
      adult: person.adult,

      children: buildTree(persons, person.Person_id),
    }));
};
export const getTree = async (root_id = null) => {
  const supabase = await createClient()
  const { data: persons, error } = await supabase
    .from('persons')
    .select('*')

  if (error) {
    return [null, null]
  }
  const tree = buildTree(persons as IPersons[], null, root_id == 0 ? null : root_id)
  return [persons,
    tree]
}

export const getPermissions = async () => {
  const supabase = await createClient()
  const { data, error } = await supabase.from("permissions").select('*')
  if (error) {
    console.error("Error fetching permissions:", error)
    return []
  }
  return data
}

export const toggleAdmin = async (id: number | string, isAdmin: boolean) => {
  const supabase = await createClient()
  const res = await supabase.from("permissions").update({ isAdmin }).eq('id', id)
  revalidatePath('/')
  revalidatePath('/settings')
  return res
}