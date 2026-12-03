import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
};

export default function Login({ status }: Props) {
    return (
        <>
            <Head title="Masuk" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="nim"
                                    className="text-xs font-bold tracking-wider uppercase"
                                >
                                    NIM
                                </Label>
                                <Input
                                    id="nim"
                                    className="h-12 rounded-xl border-white/60 bg-white/70 backdrop-blur-md placeholder:text-navy/60"
                                    type="text"
                                    name="nim"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="username"
                                    inputMode="numeric"
                                    placeholder="Contoh: 235150200111001"
                                />
                                <InputError message={errors.nim} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-bold tracking-wider uppercase"
                                    >
                                        Password
                                    </Label>
                                </div>
                                <PasswordInput
                                    id="password"
                                    className="h-12 rounded-xl border-white/60 bg-white/70 backdrop-blur-md placeholder:text-navy/60"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label htmlFor="remember">Ingat saya</Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 h-12 w-full text-base shadow-md shadow-biru/30"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Masuk →
                            </Button>
                        </div>

                        <p className="text-center text-xs leading-relaxed font-medium">
                            Akun dibuat oleh admin lab dari data kampus. Lupa
                            password? Hubungi admin lab.
                        </p>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-4 rounded-xl bg-white/70 p-3 text-center text-sm font-medium text-status-hijau">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Masuk ke PinjamLab',
    description: 'Gunakan NIM dan password dari admin lab untuk meminjam lab.',
};
