import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { FormInput, Button } from '../../components/admin/FormControls';
import { UserCheck, KeyRound, ShieldCheck } from 'lucide-react';

interface AccountProps {
    account: {
        id: number;
        name: string;
        email: string;
        is_admin: boolean;
        email_verified_at: string | null;
        created_at: string | null;
        updated_at: string | null;
    };
}

export default function Account({ account }: AccountProps) {
    const profileForm = useForm({
        name: account.name || '',
        email: account.email || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.put('/admin/account/profile', { preserveScroll: true });
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        passwordForm.put('/admin/account/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <ControlRoomLayout
            title="Administrator Account"
            subtitle="Manage your administrator credentials, email address, and security passphrase."
        >
            <Head title="Admin Account — Sajnush Control Room" />

            <div className="max-w-4xl space-y-6">
                {/* Account Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#242424] bg-[#111111] p-5 font-mono text-xs">
                    <div className="flex items-center gap-3">
                        <div className="rounded border border-emerald-900/60 bg-emerald-950/40 p-2 text-emerald-400">
                            <ShieldCheck size={18} />
                        </div>
                        <div>
                            <div className="font-medium text-[#f4f4f5]">
                                {account.name}
                            </div>
                            <div className="text-[11px] text-[#8e8e93]">
                                {account.email}
                            </div>
                        </div>
                    </div>
                    <div className="space-y-0.5 text-right text-[11px] text-[#777777]">
                        <div className="text-emerald-400 uppercase">
                            Privileged Administrator
                        </div>
                        {account.updated_at && (
                            <div>Last Updated: {account.updated_at}</div>
                        )}
                    </div>
                </div>

                {/* Profile Credentials Form */}
                <form
                    onSubmit={handleProfileSubmit}
                    className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-6"
                >
                    <div className="flex items-center gap-2.5 border-b border-[#202020] pb-3">
                        <UserCheck size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Administrator Profile
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="Display Name"
                            value={profileForm.data.name}
                            onChange={(e) =>
                                profileForm.setData('name', e.target.value)
                            }
                            error={profileForm.errors.name}
                            required
                        />
                        <FormInput
                            label="Login Email Address"
                            type="email"
                            value={profileForm.data.email}
                            onChange={(e) =>
                                profileForm.setData('email', e.target.value)
                            }
                            error={profileForm.errors.email}
                            required
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button
                            type="submit"
                            variant="primary"
                            loading={profileForm.processing}
                        >
                            Update Account Profile
                        </Button>
                    </div>
                </form>

                {/* Secure Password Change Form */}
                <form
                    onSubmit={handlePasswordSubmit}
                    className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-6"
                >
                    <div className="flex items-center gap-2.5 border-b border-[#202020] pb-3">
                        <KeyRound size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Rotate Security Passphrase
                        </h2>
                    </div>

                    <FormInput
                        label="Current Password"
                        type="password"
                        autoComplete="current-password"
                        value={passwordForm.data.current_password}
                        onChange={(e) =>
                            passwordForm.setData(
                                'current_password',
                                e.target.value,
                            )
                        }
                        error={passwordForm.errors.current_password}
                        required
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="New Password"
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.data.password}
                            onChange={(e) =>
                                passwordForm.setData('password', e.target.value)
                            }
                            error={passwordForm.errors.password}
                            helperText="Minimum 10 characters with uppercase, lowercase, and numbers."
                            required
                        />
                        <FormInput
                            label="Confirm New Password"
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) =>
                                passwordForm.setData(
                                    'password_confirmation',
                                    e.target.value,
                                )
                            }
                            error={passwordForm.errors.password_confirmation}
                            required
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button
                            type="submit"
                            variant="primary"
                            loading={passwordForm.processing}
                        >
                            Update Password Securely
                        </Button>
                    </div>
                </form>
            </div>
        </ControlRoomLayout>
    );
}
