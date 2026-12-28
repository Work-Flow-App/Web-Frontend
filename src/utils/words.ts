/** "Robert" from "Robert Hill": names on a button or beside a face need to be short. */
export const firstName = (name?: string | null, otherwise = ''): string => name?.trim().split(/\s+/)[0] || otherwise;

/** "1 job", "3 jobs", "2 people" */
export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
