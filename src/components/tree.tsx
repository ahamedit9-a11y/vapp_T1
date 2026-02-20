"use client"
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ChevronRight, ChevronDown, User, PenBox, PlusIcon } from 'lucide-react';
import EditForm from '../app/EditForm';
import { I_Tree, IPersons, Itree_nochild } from '../app/types';
import { UserContext } from '@/utils/userContext';
const TreeNodeCard = ({ node, handleEdit, isEdit, expandAll, isRoot = false }: { node: I_Tree, handleEdit: (data: Itree_nochild) => void, isEdit: boolean, expandAll: boolean, isRoot: boolean }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const loggerInUser = useContext(UserContext)
    const isAdmin = loggerInUser?.permissions?.is_admin || loggerInUser?.permissions?.isAdmin || loggerInUser?.permissions?.is_super_admin

    const hasChildren = node.children && Array.isArray(node.children) && node.children.length > 0;

    const expandRef = useRef(false)
    const toggleExpand = () => {
        expandRef.current = true
        if (hasChildren) {
            // scroll to right

            setIsExpanded(!isExpanded);
        }
    };

    const addSon = () => {
        handleEdit({
            isNew: true,
            parent_id: node.id,
            seq: (node.children?.length || 0) + 1,
            label: '',
            sex: '',
            id: 0,
            generation: '',
            image: "",
            isApproved: false,
            isArchived: false,
            whatsapp: "",
            isAlive: true,
            email: "",
            residence: "Adirampattinam",
            occupation: "",
            BID: 0,
            adult: true,

        })
    }

    useEffect(() => {
        if (isExpanded && expandRef.current) {
            const element = document.getElementById(node.children[0]?.id?.toString());
            if (element) {
                const child = element.getElementsByTagName('div')
                if (child.length) {
                    child[1]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        }
    }, [isExpanded, node.children])

    useEffect(() => {
        setIsExpanded(expandAll)
    }, [expandAll])
    if (!node || typeof node !== 'object') {
        return null;
    }

    // Hide unapproved members from non-admins on the dashboard
    if (!node.isApproved && !isAdmin && !isEdit) {
        return null
    }

    return (
        <div className={`mb-4 treenode ${isEdit ? "edit" : "view"}`} id={node.id.toString()}>
            <div
                className={`flex ${isRoot ? "w-full md:w-80" : "w-80"} items-center shadow-md rounded-lg p-4 cursor-pointer hover:bg-blue-50 ${hasChildren ? '' : 'justify-center'} ${node.isArchived || node.isAlive === false ? "grayscale bg-gray-100" : "bg-white"}`}

            >
                <div className="flex items-center space-x-4 w-full">
                    {node.image ? (
                        <img className={`w-12 h-12 rounded-full ${node?.isAlive === false ? "grayscale" : ""}`} src={node.image} alt="Large avatar" />)
                        : (
                            <div className={`bg-blue-100 p-2 rounded-full ${node?.isAlive === false ? "grayscale" : ""}`}>
                                {node.sex && <User className={node.sex == "Female" ? "text-red-600" : "text-blue-600"} size={24} />}

                            </div>
                        )}

                    <div className="flex-grow">

                        <div className='text-sm text-gray-500'>ID:{node.id} {node.BID ? `| BID:${node.BID}` : ''} {node.isApproved ? "✅" : "Awaiting Approval"}</div>
                        <div className="font-bold text-gray-800">{node.seq}.{node.label}</div>

                    </div>

                    <div className='flex'>
                        {(isEdit || isAdmin) && (
                            <div className="mr-8" onClick={() => {
                                const { children: _child, ...rest } = node
                                handleEdit(rest)
                                console.log(_child)
                            }}>
                                <PenBox />
                            </div>
                        )}

                        {hasChildren ? (<div onClick={toggleExpand}  >
                            {isExpanded ? (
                                <ChevronDown className="text-gray-500" size={24} />
                            ) : (
                                <ChevronRight className="text-gray-500" size={24} />
                            )}
                        </div>) : (isEdit || isAdmin) && <div className='w-6' onClick={addSon}><PlusIcon className="text-blue-500" size={24} /></div>}

                    </div>


                </div>
            </div>

            {
                hasChildren && isExpanded && (
                    <div className="ml-12 mt-2 space-y-2 relative">
                        <div className='liner'></div>
                        {isEdit && (
                            <div className="treenode mb-4 relative" >
                                <div className='absolute -left-[35px] top-[26px] w-[35px] border-b-2 border-gray-500'></div>
                                <button className='bg-blue-500 text-white p-2 rounded-lg w-80 shadow-md hover:bg-blue-600 transition-colors flex justify-center items-center' onClick={addSon}>
                                    <PlusIcon className="mr-2 h-4 w-4" />
                                    Add Sibling
                                </button>
                            </div>
                        )}
                        {[...node.children].sort((a, b) => +(a.seq || 0) - +(b.seq || 0)).map((child, index) => (
                            <TreeNodeCard isRoot={false} key={index} node={child} handleEdit={handleEdit} isEdit={isEdit} expandAll={expandAll} />
                        ))}

                    </div>
                )
            }
        </div >
    );
};

const Tree = ({ data = [], handleEdit, isEdit, expandAll }: { data: I_Tree[], handleEdit: (data: Itree_nochild) => void, isEdit: boolean, expandAll: boolean }) => {
    const safeData = Array.isArray(data) ? data : [];

    if (safeData.length === 0) {
        return <div className="text-gray-500 p-4">No tree data available</div>;
    }


    return (
        <div className="w-full overflow-auto bg-gray-100 rounded-lg p-4">
            {safeData.map((node, index) => (
                <TreeNodeCard key={index} isRoot={true} node={node} handleEdit={handleEdit} isEdit={isEdit} expandAll={expandAll} />
            ))}

        </div>

    );
};


export default function FamilyTree({ treeData, persons, isEdit }: { treeData: I_Tree[], persons: IPersons[], isEdit?: boolean }) {
    const [edit, setEdit] = useState<Itree_nochild | null | undefined>(null)
    const handleEdit = (data: Itree_nochild) => {
        setEdit(data)
    }

    const handleAdd = () => {
        setEdit({
            id: persons?.length,
            isAlive: true,
            label: "",
            sex: "",
            generation: "",
            parent_id: undefined,
            seq: undefined,
            isNew: true,
            image: "",
            isApproved: false,
            isArchived: false,
            whatsapp: "",
            email: "",
            residence: "",
            occupation: "",
            BID: 0,
            adult: true,
        })
    }

    const [expandAll, setExpandAll] = useState(false);
    function handleExpandAll(): void {
        setExpandAll(prev => !prev)
    }

    const loggerInUser = useContext(UserContext)
    const isAdmin = loggerInUser?.permissions?.is_admin || loggerInUser?.permissions?.isAdmin || loggerInUser?.permissions?.is_super_admin

    const filteredPersonsCount = persons.filter(p => {
        if (p.isArchived) return false;
        if (!isEdit && !p.isApproved && !isAdmin) return false;
        return true;
    }).length;

    return (
        <div className="p-2">

            <div className='flex mb-8 items-center gap-4'>
                {(isEdit || isAdmin) && <button className='bg-blue-500 text-white p-2 rounded-lg ' onClick={handleAdd}>Add New Memeber</button>}
                <button className='bg-orange-500 text-white p-2 rounded-lg ' onClick={handleExpandAll}>{expandAll ? "Hide All" : "Expand All"}</button>
                <p>Total: {filteredPersonsCount}</p>
            </div>

            <Tree data={treeData} handleEdit={handleEdit} isEdit={!!isEdit} expandAll={expandAll} />
            {edit && (isEdit || isAdmin) && (<EditForm data={edit} persons={persons} handleClose={() => setEdit(null)} />)}
        </div>
    );
}

