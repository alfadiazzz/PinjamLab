import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Props = {
    id: string;
    label: string;
    opsi: { nilai: string | number; label: string }[];
    error?: string;
    placeholder?: string;
};

/** Pilihan berlabel untuk <Form> Inertia: nilainya ikut terkirim lewat atribut name (= id). */
export function Pilihan({
    id,
    label,
    opsi,
    error,
    placeholder = 'Pilih…',
}: Props) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Select name={id} required>
                <SelectTrigger id={id} className="w-full">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {opsi.map((o) => (
                        <SelectItem key={o.nilai} value={String(o.nilai)}>
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <InputError message={error} />
        </div>
    );
}
