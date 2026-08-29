import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InfiniteGrid from '@/components/ui/infinite-grid';

// DS 42: label di atas field, copy Indonesia. Hanya login (tanpa registrasi/reset — PRD 3.1).
export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <>
            <Head title="Login Admin" />
            <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4">
                <InfiniteGrid className="absolute inset-0 z-0" />
                <div className="relative z-10 flex flex-col items-center">
                    <Link href="/" className="flex items-center gap-3">
                        <img src="/storage/cms/logo-trk.png" alt="Logo Kecamatan Tarakan Tengah" className="h-11 w-auto" />
                        <span className="leading-tight">
                            <span className="block font-semibold">Kecamatan Tarakan Tengah</span>
                            <span className="block text-[13px] text-text-secondary">Panel Admin</span>
                        </span>
                    </Link>

                    <form onSubmit={submit} className="mt-8 w-full max-w-sm rounded-[12px] border border-border bg-white/90 backdrop-blur-sm p-8" noValidate>
                        <h1 className="text-xl font-semibold">Masuk</h1>
                        <p className="mt-1 text-sm text-text-secondary">Gunakan akun admin untuk mengelola pengaduan.</p>

                        <div className="mt-6 space-y-5">
                            <div>
                                <Label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</Label>
                                <Input id="email" type="email" value={data.email} autoComplete="username" autoFocus onChange={(e) => setData('email', e.target.value)} />
                                {errors.email && <p className="mt-1 text-[13px] text-danger">{errors.email}</p>}
                            </div>
                            <div>
                                <Label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</Label>
                                <Input id="password" type="password" value={data.password} autoComplete="current-password" onChange={(e) => setData('password', e.target.value)} />
                                {errors.password && <p className="mt-1 text-[13px] text-danger">{errors.password}</p>}
                            </div>
                        </div>

                        <Button type="submit" disabled={processing} className="mt-6 h-11 w-full text-sm font-semibold">
                            {processing ? 'Memproses…' : 'Masuk'}
                        </Button>
                    </form>
                </div>
            </div>
        </>
    );
}