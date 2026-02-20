
// In-memory store for mock data
// We attach to globalThis to persist across module re-evaluations in development
const globalAny: any = globalThis;

if (!globalAny.mockDb) {
    globalAny.mockDb = {
        persons: [
            {
                Person_id: 1,
                Person_Name: 'Root User',
                Sex: 'Male',
                Generation_Level: 1,
                seq: 1,
                Parent_id: null,
                isAlive: true
            }
        ],
        permissions: [
            {
                user_id: 'mock-user-id',
                is_admin: true,
                root_id: 0
            }
        ]
    };
}

const mockDb = globalAny.mockDb;

export const createMockClient = () => {
    return {
        from: (table: string) => {
            // State for the current query chain
            let operation: 'select' | 'insert' | 'update' | 'delete' | null = null;
            let filters: { column: string; value: any }[] = [];
            let payload: any = null;
            let single = false;

            const builder: any = {
                select: (columns?: string) => {
                    // Fix: Don't overwrite modification operations
                    if (operation !== 'insert' && operation !== 'update' && operation !== 'delete') {
                        operation = 'select';
                    }
                    return builder;
                },
                insert: (data: any) => {
                    operation = 'insert';
                    payload = data;
                    return builder;
                },
                update: (data: any) => {
                    operation = 'update';
                    payload = data;
                    return builder;
                },
                delete: () => {
                    operation = 'delete';
                    return builder;
                },
                eq: (column: string, value: any) => {
                    filters.push({ column, value });
                    return builder;
                },
                order: (column: string, opts?: any) => builder,
                single: () => {
                    single = true;
                    return builder;
                },
                limit: (n: number) => builder,

                then: (resolve: any, reject: any) => {
                    try {
                        setTimeout(() => {
                            if (!mockDb[table]) {
                                mockDb[table] = [];
                            }

                            let result: any = { data: null, error: null };
                            let rows = mockDb[table];

                            const applyFilters = (r: any) => {
                                return filters.every(f => r[f.column] == f.value);
                            };

                            if (operation === 'insert') {
                                const itemsToCheck = Array.isArray(payload) ? payload : [payload];
                                console.log(`[MockDB] Inserting into ${table}:`, JSON.stringify(itemsToCheck));
                                const newItems = itemsToCheck.map((item: any) => ({ ...item }));
                                mockDb[table].push(...newItems);
                                result.data = newItems;
                                console.log(`[MockDB] ${table} count is now: ${mockDb[table].length}`);
                            }
                            else if (operation === 'update') {
                                console.log(`[MockDB] Updating ${table} filters:`, JSON.stringify(filters), "payload:", JSON.stringify(payload));
                                mockDb[table] = rows.map((r: any) => {
                                    if (applyFilters(r)) {
                                        return { ...r, ...payload };
                                    }
                                    return r;
                                });
                                result.data = mockDb[table].filter(applyFilters);
                            }
                            else if (operation === 'delete') {
                                mockDb[table] = rows.filter((r: any) => !applyFilters(r));
                                result.data = []
                            }
                            else {
                                // SELECT
                                // console.log(`[MockDB] Selecting from ${table}. Filters:`, JSON.stringify(filters));
                                let filtered = rows.filter(applyFilters);

                                if (single) {
                                    result.data = filtered.length > 0 ? filtered[0] : null;
                                } else {
                                    result.data = filtered;
                                }
                            }

                            resolve(result);
                        }, 20);
                    } catch (e) {
                        reject(e);
                    }
                }
            };

            return builder;
        },
        storage: {
            from: (bucket: string) => ({
                upload: async (path: string, file: any, opts?: any) => {
                    console.log(`[Mock Storage] Uploaded ${path}`);
                    return { data: { path }, error: null }
                },
                getPublicUrl: (path: string) => ({ data: { publicUrl: `http://localhost:3000/${path}` } }),
            }),
        },
        rpc: async (func: string, args?: any) => {
            if (func === 'max_value') {
                const maxId = mockDb.persons.reduce((max: number, p: any) => Math.max(max, p.Person_id || 0), 0);
                console.log(`[Mock RPC] max_value returned ${maxId}`);
                return { data: maxId, error: null };
            }
            return { data: null, error: null };
        },
        auth: {
            getUser: async () => ({ data: { user: { id: 'mock-user-id', email: 'mock@example.com' } }, error: null }),
            getSession: async () => ({ data: { session: { access_token: 'mock-token' } }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
        },
    };
};
