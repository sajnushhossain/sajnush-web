import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import {
    FormInput,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Save,
    Sliders,
    Palette,
    Globe,
    Search,
    Plus,
    Trash2,
} from 'lucide-react';

interface SocialLinkRecord {
    id: number | null;
    platform: string;
    label?: string | null;
    url: string;
    is_active: boolean;
    _delete?: boolean;
}

interface SettingsProps {
    settings: Record<string, string>;
    socialLinks?: SocialLinkRecord[];
}

export default function SettingsPage({
    settings,
    socialLinks = [],
}: SettingsProps) {
    const { data, setData, post, processing, errors } = useForm({
        site_name: settings.site_name || 'SAJNUSH — The Art of Becoming',
        site_tagline: settings.site_tagline || 'Where Logic Meets The Shutter',
        author_name: settings.author_name || 'Sajnush Hossain',
        brand_moniker: settings.brand_moniker || 'AYESHA.SH',
        location_city: settings.location_city || 'Jashore, Bangladesh',
        contact_email: settings.contact_email || 'sajnushhossain.cse@gmail.com',
        contact_phone: settings.contact_phone || '+8801949387422',
        github_url: settings.github_url || 'https://github.com/sajnushhossain',
        linkedin_url:
            settings.linkedin_url || 'https://linkedin.com/in/sajnushhossain',
        theme_background: settings.theme_background || '#080808',
        theme_card_surface: settings.theme_card_surface || '#171717',
        social_links: socialLinks.map((link) => ({
            id: link.id,
            platform: link.platform || '',
            label: link.label || '',
            url: link.url || '',
            is_active: Boolean(link.is_active),
            _delete: false,
        })),
    });

    const updateSocialLink = (
        idx: number,
        field: 'platform' | 'label' | 'url' | 'is_active',
        value: string | boolean,
    ) => {
        const next = [...data.social_links];
        next[idx] = { ...next[idx], [field]: value };
        setData('social_links', next);
    };

    const addSocialLink = () => {
        setData('social_links', [
            ...data.social_links,
            {
                id: null,
                platform: '',
                label: '',
                url: 'https://',
                is_active: true,
                _delete: false,
            },
        ]);
    };

    const removeSocialLink = (idx: number) => {
        const target = data.social_links[idx];
        if (!target) return;
        if (target.id === null) {
            setData(
                'social_links',
                data.social_links.filter((_, i) => i !== idx),
            );
            return;
        }
        const next = [...data.social_links];
        next[idx] = { ...target, _delete: !target._delete };
        setData('social_links', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/settings', { preserveScroll: true });
    };

    const fieldErrors = errors as Record<string, string | undefined>;

    return (
        <ControlRoomLayout
            title="Website & Architectural Settings"
            subtitle="Configure global metadata, brand identity, social links, contact coordinates, and theme tokens."
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/seo"
                        className="inline-flex items-center gap-1.5 rounded border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-xs text-[#d4d4d8] transition-colors hover:bg-[#1c1c1c] hover:text-white"
                    >
                        <Search size={13} />
                        <span>SEO &amp; OpenGraph</span>
                    </Link>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        loading={processing}
                        icon={<Save size={14} />}
                    >
                        Save Settings
                    </Button>
                </div>
            }
        >
            <Head title="Settings — Sajnush Control Room" />

            <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
                {/* General Brand Settings */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center gap-3 border-b border-[#202020] pb-3">
                        <Globe size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Global Metadata & Identity
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="Portfolio Title (Meta & OG)"
                            value={data.site_name}
                            onChange={(e) =>
                                setData('site_name', e.target.value)
                            }
                            error={fieldErrors.site_name}
                            required
                        />
                        <FormInput
                            label="Core Tagline"
                            value={data.site_tagline}
                            onChange={(e) =>
                                setData('site_tagline', e.target.value)
                            }
                            error={fieldErrors.site_tagline}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FormInput
                            label="Author Name"
                            value={data.author_name}
                            onChange={(e) =>
                                setData('author_name', e.target.value)
                            }
                            error={fieldErrors.author_name}
                            required
                        />
                        <FormInput
                            label="Studio Moniker"
                            value={data.brand_moniker}
                            onChange={(e) =>
                                setData('brand_moniker', e.target.value)
                            }
                            error={fieldErrors.brand_moniker}
                            required
                        />
                        <FormInput
                            label="Geographic Coordinates / City"
                            value={data.location_city}
                            onChange={(e) =>
                                setData('location_city', e.target.value)
                            }
                            error={fieldErrors.location_city}
                            required
                        />
                    </div>
                </div>

                {/* Social & Channel Links */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center gap-3 border-b border-[#202020] pb-3">
                        <Sliders size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Communications & Channels
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="Inquiry Forwarding Email"
                            type="email"
                            value={data.contact_email}
                            onChange={(e) =>
                                setData('contact_email', e.target.value)
                            }
                            error={fieldErrors.contact_email}
                            required
                        />
                        <FormInput
                            label="Direct Phone / WhatsApp"
                            value={data.contact_phone}
                            onChange={(e) =>
                                setData('contact_phone', e.target.value)
                            }
                            error={fieldErrors.contact_phone}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="GitHub Profile URL"
                            value={data.github_url}
                            onChange={(e) =>
                                setData('github_url', e.target.value)
                            }
                            error={fieldErrors.github_url}
                            placeholder="https://github.com/..."
                        />
                        <FormInput
                            label="LinkedIn Profile URL"
                            value={data.linkedin_url}
                            onChange={(e) =>
                                setData('linkedin_url', e.target.value)
                            }
                            error={fieldErrors.linkedin_url}
                            placeholder="https://linkedin.com/in/..."
                        />
                    </div>

                    <div className="space-y-3 border-t border-[#202020] pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-mono text-[11px] tracking-wider text-[#a1a1aa] uppercase">
                                Public Social Links (
                                {
                                    data.social_links.filter((l) => !l._delete)
                                        .length
                                }
                                )
                            </p>
                            <button
                                type="button"
                                onClick={addSocialLink}
                                className="inline-flex items-center gap-1.5 rounded border border-[#2a2a2a] bg-[#161616] px-2.5 py-1 font-mono text-[11px] text-[#e4e4e7] transition-colors hover:border-[#444444] hover:text-white"
                            >
                                <Plus size={12} />
                                <span>Add Social Link</span>
                            </button>
                        </div>

                        {data.social_links.length > 0 ? (
                            <div className="space-y-3">
                                {data.social_links.map((link, idx) => (
                                    <div
                                        key={link.id ?? `new-${idx}`}
                                        className={`grid grid-cols-1 items-start gap-3 rounded border p-3.5 md:grid-cols-12 ${
                                            link._delete
                                                ? 'border-red-900/50 bg-[#140e0e] opacity-60'
                                                : 'border-[#242424] bg-[#151515]'
                                        }`}
                                    >
                                        <div className="md:col-span-3">
                                            <FormInput
                                                label="Platform"
                                                value={link.platform}
                                                onChange={(e) =>
                                                    updateSocialLink(
                                                        idx,
                                                        'platform',
                                                        e.target.value,
                                                    )
                                                }
                                                error={
                                                    fieldErrors[
                                                        `social_links.${idx}.platform`
                                                    ]
                                                }
                                                placeholder="GitHub, Instagram..."
                                                required={!link._delete}
                                            />
                                        </div>
                                        <div className="md:col-span-3">
                                            <FormInput
                                                label="Display Label"
                                                value={link.label}
                                                onChange={(e) =>
                                                    updateSocialLink(
                                                        idx,
                                                        'label',
                                                        e.target.value,
                                                    )
                                                }
                                                error={
                                                    fieldErrors[
                                                        `social_links.${idx}.label`
                                                    ]
                                                }
                                            />
                                        </div>
                                        <div className="md:col-span-4">
                                            <FormInput
                                                label="URL (https://)"
                                                value={link.url}
                                                onChange={(e) =>
                                                    updateSocialLink(
                                                        idx,
                                                        'url',
                                                        e.target.value,
                                                    )
                                                }
                                                error={
                                                    fieldErrors[
                                                        `social_links.${idx}.url`
                                                    ]
                                                }
                                                required={!link._delete}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between gap-2 pt-1 md:col-span-2 md:pt-6">
                                            <FormCheckbox
                                                label="Active"
                                                checked={link.is_active}
                                                onChange={(e) =>
                                                    updateSocialLink(
                                                        idx,
                                                        'is_active',
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeSocialLink(idx)
                                                }
                                                title={
                                                    link._delete
                                                        ? 'Undo removal'
                                                        : 'Remove social link'
                                                }
                                                aria-label={
                                                    link._delete
                                                        ? 'Undo removal'
                                                        : `Remove ${link.platform || 'social link'}`
                                                }
                                                className="rounded border border-[#2a2a2a] p-1.5 text-[#a1a1aa] transition-colors hover:border-red-800 hover:text-red-400"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="font-mono text-xs text-[#71717a]">
                                No social links configured yet. Click Add Social
                                Link to create one.
                            </p>
                        )}
                    </div>
                </div>

                {/* Architectural Theme Tokens */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center gap-3 border-b border-[#202020] pb-3">
                        <Palette size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Architectural Theme Tokens (Black-Only Language)
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <FormInput
                                label="Primary Canvas Background"
                                value={data.theme_background}
                                onChange={(e) =>
                                    setData('theme_background', e.target.value)
                                }
                                error={fieldErrors.theme_background}
                                required
                            />
                            <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-[#777777]">
                                <span
                                    className="inline-block h-4 w-4 rounded border border-[#333333]"
                                    style={{
                                        backgroundColor: data.theme_background,
                                    }}
                                />
                                <span>Pure Dark Architectural Obsidian</span>
                            </div>
                        </div>

                        <div>
                            <FormInput
                                label="Card Surface Background"
                                value={data.theme_card_surface}
                                onChange={(e) =>
                                    setData(
                                        'theme_card_surface',
                                        e.target.value,
                                    )
                                }
                                error={fieldErrors.theme_card_surface}
                                required
                            />
                            <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-[#777777]">
                                <span
                                    className="inline-block h-4 w-4 rounded border border-[#333333]"
                                    style={{
                                        backgroundColor:
                                            data.theme_card_surface,
                                    }}
                                />
                                <span>Basalt Stone Surface</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <Button
                        type="submit"
                        variant="primary"
                        loading={processing}
                        icon={<Save size={14} />}
                    >
                        Save Architectural Settings
                    </Button>
                </div>
            </form>
        </ControlRoomLayout>
    );
}
