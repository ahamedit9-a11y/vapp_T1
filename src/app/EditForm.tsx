import React, { useContext, useState } from 'react'
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import { approve, remove, update } from './actions';
import { IPersons, Itree_nochild } from './types';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

import FileUploadWithPreview from '@/components/FileUploadWithPreview';
import { UserContext } from '@/utils/userContext';

export default function EditForm({
    data,
    persons,
    handleClose,
}: {
    data: Itree_nochild,
    persons: IPersons[]
    handleClose: () => void
}) {
    const router = useRouter()
    const loggedInUser = useContext(UserContext)
    const isAdmin = loggedInUser?.permissions?.is_admin || loggedInUser?.permissions?.isAdmin || loggedInUser?.permissions?.is_super_admin;
    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<IPersons>({
        defaultValues: {
            Person_Name: data?.label,
            Sex: data?.sex,
            Generation_Level: data?.generation,
            Parent_id: data?.parent_id,
            seq: data?.seq,
            whatsapp: data?.whatsapp,
            email: data?.email,
            residence: data?.residence || "Adirampattinam",
            occupation: data?.occupation || "",
            BID: data?.BID || 0,
            adult: data?.adult !== undefined ? data.adult : true,
            isAlive: data?.isAlive !== undefined ? data.isAlive : true,
        }
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(false)
    const handleApprove = async () => {
        setLoading(true)
        approve(data?.id).then(() => {
            toast.success("Member Approved")
        }).catch(() => {
            toast.error("Failed")
        }).finally(() => {
            setLoading(false)
            router.refresh()
            handleClose()
        })
    }
    const handleDelete = async () => {
        if (confirm("Do you want to Delete " + data?.label)) {
            setLoading(true)

            remove(data?.id, isAdmin)
                .then(() => {
                    toast.success("Member Deleted")
                    router.refresh()
                    handleClose()
                }).catch((error) => {
                    console.log(error)
                    toast.error("Failed")
                    return
                }).finally(() => {
                    setLoading(false)
                })
        }

    }
    const onSubmit = (payload: IPersons) => {
        setLoading(true)
        const formData = new FormData
        if (selectedFile) {
            formData.append("file", selectedFile)
        }

        // Ensure Parent_id is a number
        if (payload.Parent_id) {
            payload.Parent_id = typeof payload.Parent_id === 'string' ? parseInt(payload.Parent_id) : payload.Parent_id
        }

        update(payload, data?.id, data.isNew, selectedFile ? formData : null)
            .then(() => {
                toast.success(data?.isNew ? "Member Added" : "Member Updated")
                router.refresh()
                handleClose()
            }).catch((error) => {
                console.log(error)
                toast.error("Failed")
                return
            }).finally(() => {
                setLoading(false)
            })
    };

    const parentOptions = persons.filter(e => e.Sex != "Female").map(e => (
        {
            value: e.Person_id,
            label: e.Person_Name + " s/o " + e.parent?.Person_Name
        }
    ))


    return (
        <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                <div className="fixed inset-0 bg-gray-500/75 transition-opacity" aria-hidden="true"></div>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl">
                            <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                <div className="">

                                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                                        <h3 className="text-base font-semibold text-gray-900" id="modal-title">{data?.isNew ? "Add New Member" : "Edit"} {data?.label}</h3>
                                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                                            {/* Name Input */}
                                            <div>
                                                <label htmlFor="name" className="block text-gray-700 font-medium mb-1">
                                                    Name
                                                </label>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    {...register("Person_Name", { required: "Name is required" })}
                                                    className={`w-full px-4 py-2 border ${errors.Person_Name ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter name"
                                                />
                                                {errors.Person_Name && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.Person_Name.message?.toString()}</p>
                                                )}
                                            </div>

                                            {/* Gender Dropdown */}
                                            <div>
                                                <label htmlFor="gender" className="block text-gray-700 font-medium mb-1">
                                                    Gender
                                                </label>
                                                <select
                                                    id="gender"
                                                    {...register("Sex", { required: "Please select a gender" })}
                                                    className={`w-full px-4 py-2 border ${errors.Sex ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                >
                                                    <option value="">Select gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                </select>
                                                {errors.Sex && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.Sex.message?.toString()}</p>
                                                )}
                                            </div>

                                            {/* Parent Dropdown */}
                                            {/* Parent Dropdown (Searchable) */}
                                            <div>
                                                <label htmlFor="parent" className="block text-gray-700 font-medium mb-1">
                                                    Parent
                                                </label>
                                                <Controller
                                                    name="Parent_id"
                                                    control={control}
                                                    render={({ field: { onChange, value, name } }) => (
                                                        <Select
                                                            name={name}
                                                            classNamePrefix="addl-class"
                                                            options={parentOptions}
                                                            value={parentOptions.find(c => c.value === value) || { label: "", value: "" }}
                                                            onChange={val => onChange(val?.value)}
                                                            isSearchable={true}
                                                        />
                                                    )}
                                                />
                                                {errors.Parent_id && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.Parent_id.message?.toString()}</p>
                                                )}
                                            </div>


                                            {/* Seq Input */}
                                            <div>
                                                <label htmlFor="seq" className="block text-gray-700 font-medium mb-1">
                                                    Seq
                                                </label>
                                                <input
                                                    type="number"
                                                    id="seq"
                                                    {...register("seq", {
                                                        required: "Sequence number is required",
                                                        valueAsNumber: true,
                                                        min: { value: 1, message: "Seq must be at least 1" },
                                                    })}
                                                    className={`w-full px-4 py-2 border ${errors.seq ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter sequence number"
                                                />
                                                {errors.seq && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.seq?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            {/* Whatsapp Mobile number field */}
                                            <div>
                                                <label htmlFor="seq" className="block text-gray-700 font-medium mb-1">
                                                    Whatsapp
                                                </label>
                                                <input
                                                    type="tel"
                                                    id="seq"

                                                    {...register("whatsapp", {

                                                    })}
                                                    className={`w-full px-4 py-2 border ${errors.whatsapp ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder=" Whatsapp No. with Country Code"
                                                />
                                                {errors.whatsapp && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.whatsapp?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            {/* Email field */}
                                            <div>
                                                <label htmlFor="seq" className="block text-gray-700 font-medium mb-1">
                                                    Whatsapp
                                                </label>
                                                <input
                                                    type="email"
                                                    id="seq"
                                                    {...register("email", {

                                                    })}
                                                    className={`w-full px-4 py-2 border ${errors.email ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter Email"
                                                />
                                                {errors.email && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.email?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            {/* Residence field */}
                                            <div>
                                                <label htmlFor="residence" className="block text-gray-700 font-medium mb-1">
                                                    Residence
                                                </label>
                                                <input
                                                    type="text"
                                                    id="residence"
                                                    {...register("residence")}
                                                    className={`w-full px-4 py-2 border ${errors.residence ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter Residence"
                                                />
                                                {errors.residence && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.residence?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            {/* Residence field */}
                                            <div>
                                                <label htmlFor="residence" className="block text-gray-700 font-medium mb-1">
                                                    Occupation
                                                </label>
                                                <input
                                                    type="text"
                                                    id="occupation"
                                                    {...register("occupation")}
                                                    className={`w-full px-4 py-2 border ${errors.occupation ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter Occupation"
                                                />
                                                {errors.occupation && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.residence?.message?.toString() || ""}</p>
                                                )}
                                            </div>
                                            {/* Branch ID field */}
                                            <div>
                                                <label htmlFor="BID" className="block text-gray-700 font-medium mb-1">
                                                    Branch ID
                                                </label>
                                                <input
                                                    type="number"
                                                    id="BID"
                                                    {...register("BID", { valueAsNumber: true })}
                                                    className={`w-full px-4 py-2 border ${errors.BID ? "border-red-500" : "border-gray-300"
                                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    placeholder="Enter Branch ID"
                                                />
                                                {errors.BID && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.BID?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label htmlFor="isAlive" className="block text-gray-700 font-medium mb-1">
                                                    Is Alive ?
                                                </label>
                                                <div className="flex space-x-4 items-center">


                                                    <input
                                                        type="checkbox"
                                                        id="isAlive"
                                                        {...register("isAlive")}
                                                        className={` px-4 py-2 border ${errors.isAlive ? "border-red-500" : "border-gray-300"
                                                            } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    />
                                                    <label>Alive</label>


                                                </div>
                                                {errors.isAlive && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.isAlive?.message?.toString() || ""}</p>
                                                )}

                                            </div>

                                            <div>
                                                <label htmlFor="adult" className="block text-gray-700 font-medium mb-1">
                                                    Is Adult ?
                                                </label>
                                                <div className="flex space-x-4 items-center">
                                                    <input
                                                        type="checkbox"
                                                        id="adult"
                                                        {...register("adult")}
                                                        className={` px-4 py-2 border ${errors.adult ? "border-red-500" : "border-gray-300"
                                                            } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                                    />
                                                    <label>Adult</label>
                                                </div>
                                                {errors.adult && (
                                                    <p className="text-red-500 text-sm mt-1">{errors?.adult?.message?.toString() || ""}</p>
                                                )}
                                            </div>

                                            <FileUploadWithPreview defaultImage={data.image} selectedFile={selectedFile} setSelectedFile={setSelectedFile} />

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-200 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                                {/* Approve Button: Only for admins, only for existing members not yet approved */}
                                {isAdmin && !data.isNew && !data.isApproved && (
                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={handleApprove}
                                        className="inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 sm:ml-3 sm:w-auto"
                                    >
                                        {loading ? "loading..." : "Approve"}
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 sm:ml-3 sm:w-auto">
                                    {loading ? "Saving..." : "Save"}</button>
                                <button
                                    onClick={handleClose}
                                    type="reset" className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">Cancel</button>

                                <button type="button" onClick={handleDelete} className='inline-flex w-full justify-center rounded-md mr-4 bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto'>
                                    Delete
                                </button>

                                {isAdmin && data.isApproved && (
                                    <div className="flex items-center text-sm text-green-700 font-medium mr-auto">
                                        <span className="mr-2">✅ Approved</span>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </form>
        </div>

    )
}
