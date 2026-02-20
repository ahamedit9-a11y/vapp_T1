
import { getUserInfo } from "@/utils/supabase/getUserInfo";
import { getPermissions, toggleAdmin } from "../actions";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function SettingsPage() {
    const userInfo = await getUserInfo(true);

    // Check for admin permissions
    const isAdmin = userInfo?.permissions?.is_admin || userInfo?.permissions?.isAdmin || userInfo?.permissions?.is_super_admin;

    if (!isAdmin) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-900">
                <div className="text-center p-8 bg-white shadow-xl rounded-2xl border border-gray-100">
                    <h1 className="text-3xl font-extrabold text-red-600 mb-4">Access Denied</h1>
                    <p className="text-gray-600 mb-4">You do not have permission to view this page.</p>
                    <div className="bg-gray-100 p-4 rounded-lg text-left">
                        <p className="text-xs font-mono text-gray-500 mb-1 font-bold">Your User ID:</p>
                        <p className="text-sm font-mono text-gray-800 break-all">{userInfo?.user?.id || "Not logged in"}</p>
                    </div>
                    <p className="mt-4 text-xs text-gray-400 italic">Please provide this ID to the database administrator to grant you access.</p>
                </div>
            </div>
        );
    }

    const permissions = await getPermissions();

    async function handleToggle(id: number, currentStatus: boolean) {
        "use server"
        await toggleAdmin(id, !currentStatus);
        revalidatePath('/settings');
    }

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="sm:flex sm:items-center mb-10">
                <div className="sm:flex-auto">
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">User Permissions</h1>
                    <p className="mt-4 text-base text-gray-600 max-w-2xl">
                        Manage administrative access for users. Admins can approve new family members and edit the tree.
                    </p>
                </div>
            </div>

            <div className="mt-8 flow-root">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-hidden shadow-2xl ring-1 ring-black ring-opacity-5 rounded-2xl bg-white">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-5 pl-8 pr-4 text-left text-sm font-semibold text-gray-900 sm:pl-8 uppercase tracking-wider">ID</th>
                                        <th scope="col" className="px-4 py-5 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">User ID</th>
                                        <th scope="col" className="px-4 py-5 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Root ID</th>
                                        <th scope="col" className="px-4 py-5 text-left text-sm font-semibold text-gray-900 uppercase tracking-wider">Role</th>
                                        <th scope="col" className="relative py-5 pl-4 pr-8 sm:pr-8 text-right text-sm font-semibold uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {permissions.map((perm: any) => (
                                        <tr key={perm.id} className="hover:bg-blue-50/50 transition-colors duration-200">
                                            <td className="whitespace-nowrap py-6 pl-8 pr-4 text-sm font-medium text-gray-900">{perm.id}</td>
                                            <td className="whitespace-nowrap px-4 py-6 text-sm text-gray-500 font-mono text-xs">{perm.user_id}</td>
                                            <td className="whitespace-nowrap px-4 py-6 text-sm text-gray-500">{perm.root_id}</td>
                                            <td className="whitespace-nowrap px-4 py-6 text-sm">
                                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${perm.isAdmin ? 'bg-indigo-50 text-indigo-700 ring-indigo-700/10' : 'bg-gray-50 text-gray-600 ring-gray-500/10'}`}>
                                                    {perm.isAdmin ? 'Administrator' : 'User'}
                                                </span>
                                            </td>
                                            <td className="relative whitespace-nowrap py-6 pl-4 pr-8 text-right text-sm font-medium sm:pr-8">
                                                <form action={handleToggle.bind(null, perm.id, perm.isAdmin)}>
                                                    <button
                                                        type="submit"
                                                        className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all duration-300 transform active:scale-95 ${perm.isAdmin ? 'bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'}`}
                                                    >
                                                        {perm.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                                                    </button>
                                                </form>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
