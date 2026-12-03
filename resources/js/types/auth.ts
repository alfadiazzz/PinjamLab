export type User = {
    id: number;
    nim: string;
    name: string;
    peran: 'mahasiswa' | 'admin';
    email: string;
    avatar?: string;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
