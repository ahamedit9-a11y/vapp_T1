"use client"
import { signOut } from '@/app/login/actions'
import { UserContext } from '@/utils/userContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useContext, useEffect, useState } from 'react'

export default function Header({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathName = usePathname()

  const loggedInUser = useContext(UserContext)

  const handleSignout = async () => {
    await signOut()
  }

  const [isOpen, setIsOpen] = useState(false)
  function handleClose(): void {
    setIsOpen(false)
  }

  useEffect(() => {
    setIsOpen(false)
  }, [pathName])



  function handleOpen(): void {
    setIsOpen(true)
  }

  return (
    <header className={`bg-gray-900 text-light shadow-md ${loggedInUser?.permissions?.isAdmin ? "border border-red-600 border-t-0 border-l-0 border-r-0 border-b-8" : ""} `}>
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between p-2 lg:px-8"
        aria-label="Global"
      >

        <div className="flex lg:hidden">
          <button
            type="button"
            onClick={handleOpen}
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
          >
            <span className="sr-only">Open main menu</span>
            <svg
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              aria-hidden="true"
              data-slot="icon"
            >
              <path
                className='text-white'
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        </div>
        <div className="hidden lg:flex lg:gap-x-12">

          <Link href="/" className="text-sm/6 font-semibold text-white hover:text-blue-500">
            View All
          </Link>

          <Link href="/edit" className="text-sm/6 font-semibold text-white hover:text-blue-500">
            Edit
          </Link>
          {(loggedInUser?.permissions?.is_admin || loggedInUser?.permissions?.isAdmin || loggedInUser?.permissions?.is_super_admin) && (
            <Link href="/settings" className="text-sm/6 font-semibold text-white hover:text-blue-500">
              Settings
            </Link>
          )}
        </div>
        <div className="hidden lg:flex lg:flex-1 lg:justify-end">
          {isLoggedIn ? (
            <button className='p-2 text-sm/6 font-semibold bg-red-500 hover:bg-red-300 text-white rounded-sm' onClick={handleSignout}>
              Log Out
            </button>
          ) : (
            <Link href="/login" className="p-2 text-sm/6 font-semibold bg-blue-500 hover:bg-blue-300 text-white rounded-sm">
              Log in <span aria-hidden="true">→</span>
            </Link>
          )}

        </div>
      </nav>
      {/* Mobile menu, show/hide based on menu open state. */}
      {isOpen && (
        <div className="lg:hidden bg-gray-900" role="dialog" aria-modal="true">
          {/* Background backdrop, show/hide based on slide-over state. */}
          <div className="fixed bg-gray-900 inset-0 z-10" />
          <div className="fixed bg-gray-900 inset-y-0 right-0 z-10 w-full overflow-y-auto px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="flex  items-center justify-between">
              <Link href="#" className="-m-1.5 p-1.5">
                <span className="sr-only">Family Tree</span>
              </Link>
              <button onClick={handleClose} type="button" className="-m-2.5 rounded-md p-2.5 text-red-700">
                <span className="sr-only" >Close menu</span>
                <svg
                  className="size-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="space-y-2 py-6">

                  <Link
                    href="/"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:text-blue-500"
                  >
                    View All
                  </Link>
                  <Link
                    href="/edit"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:text-blue-500"
                  >
                    Edit
                  </Link>
                  {(loggedInUser?.permissions?.is_admin || loggedInUser?.permissions?.isAdmin || loggedInUser?.permissions?.is_super_admin) && (
                    <Link
                      href="/settings"
                      className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-white hover:text-blue-500"
                    >
                      Settings
                    </Link>
                  )}
                </div>
                {isLoggedIn ? (
                  <div className="py-6">

                    <button
                      onClick={handleSignout}
                      className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold bg-blue-500 hover:bg-blue-300 text-white rounded-sm"
                    >
                      Log Out
                    </button>
                  </div>
                ) : (
                  <div className="py-6">

                    <Link
                      href="/login"
                      className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold bg-red-500 hover:bg-red-300 text-white rounded-sm"
                    >
                      Log in
                    </Link>
                  </div>
                )}


              </div>
            </div>
          </div>
        </div>
      )}

    </header>

  )
}
