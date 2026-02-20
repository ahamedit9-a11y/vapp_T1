"use client"
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function PageLoading() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleStart = (url) => (url !== router.asPath) && setLoading(true);
        const handleComplete = (url) => (url === router.asPath) && setLoading(false);

        router.events.on('routeChangeStart', handleStart)
        router.events.on('routeChangeComplete', handleComplete)
        router.events.on('routeChangeError', handleComplete)

        return () => {
            router.events.off('routeChangeStart', handleStart)
            router.events.off('routeChangeComplete', handleComplete)
            router.events.off('routeChangeError', handleComplete)
        }
    })
    
    return loading && (<div className='w-full'>
        <div className='h-1.5 w-full bg-pink-100 overflow-hidden'>
          <div className='progress w-full h-full bg-pink-500 left-right'></div>
        </div>
  </div>
  );
}