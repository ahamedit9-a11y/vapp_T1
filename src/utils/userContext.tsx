
"use client"
import { createContext } from 'react';
import { User } from "@supabase/supabase-js";
// allow explicit any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const UserContext = createContext<null | { user: User; permissions: any; root_id: any; }>(null);


export function Providers({ children,data }) {
    return (
        <UserContext.Provider value={data}>
        {children}
        </UserContext.Provider>
    );
  }