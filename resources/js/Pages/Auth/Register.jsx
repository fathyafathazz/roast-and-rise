import { GoogleButton } from '../../Components/GoogleButton';
import { Head, Link, useForm } from "@inertiajs/react";
import { AuthCard, authButton, authInput } from "../../Components/AuthCard";

const FIELDS = [
    ["name", "Nama", "text", "name"],
    ["email", "Email", "email", "email"],
    ["phone", "No. WhatsApp (opsional)", "tel", "tel"],
    ["password", "Kata sandi (min. 8 karakter)", "password", "new-password"],
    ["password_confirmation", "Ulangi kata sandi", "password", "new-password"],
];

export default function Register() {
    const { data, setData, post, processing, errors } = useForm(
        Object.fromEntries(FIELDS.map(([key]) => [key, ""])),
    );

    return (
        <>
            <Head title="Daftar" />
            <AuthCard title="Buat akun" image="/images/assets/register.webp">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        post("/register");
                    }}
                    className="mt-5 space-y-4"
                >
                    {FIELDS.map(([key, label, type, auto]) => (
                        <label
                            key={key}
                            className="block text-sm font-semibold"
                        >
                            {label}
                            <input
                                type={type}
                                autoComplete={auto}
                                className={authInput}
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                                required={key !== "phone"}
                            />
                            {errors[key] && (
                                <span
                                    role="alert"
                                    className="mt-1 block text-xs text-red-700"
                                >
                                    {errors[key]}
                                </span>
                            )}
                        </label>
                    ))}
                    <button
                        type="submit"
                        disabled={processing}
                        className={authButton}
                    >
                        {processing ? "Mendaftar…" : "Daftar"}
                    </button>
                </form>
                <div className="mt-3">
                    <GoogleButton label="Daftar dengan Google" />
                </div>
                <Link href="/login" className="mt-5 block text-center text-sm font-semibold underline">
                    Sudah punya akun? Masuk
                </Link>
            </AuthCard>
        </>
    );
}
