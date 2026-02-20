export type I_Tree = {
    label: string,
    sex: string,
    id: number,
    generation: string,
    seq: number | undefined,
    isAlive: boolean,
    parent_id: number | undefined
    isNew?: boolean
    image: string
    isApproved: boolean,
    isArchived: boolean,
    whatsapp: string,
    email: string,
    residence: string,
    occupation: string,
    BID?: number,
    adult?: boolean,
    children: I_Tree[]
}

export type Itree_nochild = Omit<I_Tree, "children">


export type IPersons = {
    Person_id: number
    Person_Name: string
    Sex: string,
    Generation_Level: string,
    seq: number,
    Parent_id: number | null,
    whatsapp?: string,
    email?: string,
    residence?: string,
    occupation?: string,
    BID?: number,
    adult?: boolean,
    parent: {
        Person_Name: string
    }
    Image?: string
    isApproved: boolean
    isArchived: boolean
    isAlive: boolean

}