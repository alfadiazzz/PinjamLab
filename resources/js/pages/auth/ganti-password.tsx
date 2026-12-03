import { Form, Head } from '@inertiajs/react';
import GantiPasswordController from '@/actions/App/Http/Controllers/GantiPasswordController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';

type Props = {
    passwordRules: string;
};

export default function GantiPassword({ passwordRules }: Props) {
    return (
        <>
            <Head title="Ganti Password" />

            <Form
                {...GantiPasswordController.update.form()}
                resetOnError={[
                    'password',
                    'password_confirmation',
                    'current_password',
                ]}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="current_password">
                                Password saat ini
                            </Label>
                            <PasswordInput
                                id="current_password"
                                name="current_password"
                                required
                                autoFocus
                                autoComplete="current-password"
                                placeholder="Password dari admin lab"
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">Password baru</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoComplete="new-password"
                                placeholder="Password baru"
                                passwordrules={passwordRules}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                Ulangi password baru
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                placeholder="Ulangi password baru"
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="mt-2 w-full"
                            disabled={processing}
                        >
                            {processing && <Spinner />}
                            Simpan Password Baru
                        </Button>

                        <div className="text-center text-sm text-muted-foreground">
                            Bukan akunmu?{' '}
                            <TextLink href={logout()} as="button">
                                Keluar
                            </TextLink>
                        </div>
                    </div>
                )}
            </Form>
        </>
    );
}

GantiPassword.layout = {
    title: 'Ganti password dulu',
    description:
        'Demi keamanan, ganti password awal dari admin lab sebelum memakai PinjamLab.',
};
