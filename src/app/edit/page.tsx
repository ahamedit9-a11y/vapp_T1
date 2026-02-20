import FamilyTree from "@/components/tree"
import { getUserInfo } from "@/utils/supabase/getUserInfo"
import { getTree } from "../actions"


export default async function PrivatePage() {
    const data = await getUserInfo(true)
    
    const [persons,tree] = await getTree(data?.root_id)

    if (!persons) {
      return "Failed to load"
    }
  
    return <FamilyTree treeData={tree} persons={persons} isEdit={true} />

}