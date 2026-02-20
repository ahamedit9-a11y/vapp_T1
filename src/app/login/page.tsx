import { login } from "@/app/login/actions"

export default function LoginPage() {
  return (
    <form className="max-w-sm mx-auto mt-8 p-6 bg-white shadow-lg rounded-lg space-y-6">
  <div>
    <label
      htmlFor="email"
      className="block text-sm font-medium text-gray-700 mb-2"
    >
      Email:
    </label>
    <input
      id="email"
      name="email"
      type="email"
      required
      className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
      placeholder="Enter your email"
    />
  </div>
  <div>
    <label
      htmlFor="password"
      className="block text-sm font-medium text-gray-700 mb-2"
    >
      Password:
    </label>
    <input
      id="password"
      name="password"
      type="password"
      required
      className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
      placeholder="Enter your password"
    />
  </div>
  <div className="flex justify-between items-center space-x-4">
    <button
      formAction={login}
      type="submit"
      className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      Log in
    </button>
  </div>
</form>
  )
}