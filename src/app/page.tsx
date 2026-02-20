import { getTree } from "./actions";
import FamilyTree from "../components/tree";

export const dynamic = 'force-dynamic'

export default async function Home() {

  const [persons,tree] = await getTree()

  if (!persons) {
    return "Failed to load"
  }

  return <FamilyTree treeData={tree} persons={persons} />
}
