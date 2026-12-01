import React, { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import {
    FormInput,
    FormTextarea,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Save,
    User,
    ShieldCheck,
    Upload,
    X,
    Image as ImageIcon,
} from 'lucide-react';

interface ProfileProps {
    profile: {
        full_name?: string;
        headline?: string;
        bio?: string;
        developer_intro?: string;
        photography_intro?: string;
        creative_philosophy?: string;
        portrait_image?: string;
        resume_url?: string;
        location?: string;
        email?: string;
        phone?: string;
        is_available_for_hire?: boolean;
        author_name?: string;
        brand_moniker?: string;
        location_city?: string;
        contact_email?: string;
        contact_phone?: string;
        biography_excerpt?: string;
        published_experience?: string;
    };
}

export default function Profile({ profile }: ProfileProps) {
    const [portraitPreview, setPortraitPreview] = useState<string | null>(null);
    const [previewError, setPreviewError] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        full_name:
            profile.full_name || profile.author_name || 'Sajnush Hossain',
        headline:
            profile.headline ||
            'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
        brand_moniker: profile.brand_moniker || 'AYESHA.SH',
        location:
            profile.location || profile.location_city || 'Jashore, Bangladesh',
        email:
            profile.email ||
            profile.contact_email ||
            'sajnushhossain.cse@gmail.com',
        phone: profile.phone || profile.contact_phone || '+8801949387422',
        bio: profile.bio || profile.biography_excerpt || '',
        developer_intro: profile.developer_intro || '',
        photography_intro: profile.photography_intro || '',
        creative_philosophy: profile.creative_philosophy || '',
        published_experience: profile.published_experience || '',
        portrait_image:
            profile.portrait_image || '/images/profile/sajnush-portrait.jpg',
        portrait_file: null as File | null,
        resume_url: profile.resume_url || '',
        is_available_for_hire: profile.is_available_for_hire ?? true,
    });

    // Keep portrait_image synchronized after server redirect with newly uploaded URL
    useEffect(() => {
        if (profile.portrait_image) {
            setData('portrait_image', profile.portrait_image);
            setPreviewError(false);
        }
    }, [profile.portrait_image]);

    useEffect(() => {
        return () => {
            if (portraitPreview) {
                URL.revokeObjectURL(portraitPreview);
            }
        };
    }, [portraitPreview]);

    const handlePortraitFileChange = (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0] || null;
        if (portraitPreview) {
            URL.revokeObjectURL(portraitPreview);
        }
        if (file) {
            setPortraitPreview(URL.createObjectURL(file));
            setPreviewError(false);
            setData('portrait_file', file);
        } else {
            setPortraitPreview(null);
            setData('portrait_file', null);
        }
    };

    const clearSelectedPortraitFile = () => {
        if (portraitPreview) {
            URL.revokeObjectURL(portraitPreview);
        }
        setPortraitPreview(null);
        setData('portrait_file', null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                if (portraitPreview) {
                    URL.revokeObjectURL(portraitPreview);
                }
                setPortraitPreview(null);
                setData('portrait_file', null);
            },
        });
    };

    const activePortraitSrc =
        portraitPreview ||
        data.portrait_image ||
        '/images/profile/sajnush-portrait.jpg';

    return (
        <ControlRoomLayout
            title="Profile & Biography"
            subtitle="Revise identity metadata, creative creed, archival portrait, and contact coordinates."
            actions={
                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    loading={processing}
                    icon={<Save size={14} />}
                >
                    Save Changes
                </Button>
            }
        >
            <Head title="Profile — Sajnush Control Room" />

            <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
                {/* Core Personal Identity Card */}
                <div className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center gap-3 border-b border-[#202020] pb-3">
                        <User size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Personal &amp; Studio Identity
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="Full Professional Name"
                            value={data.full_name}
                            onChange={(e) =>
                                setData('full_name', e.target.value)
                            }
                            error={errors.full_name}
                            required
                        />
                        <FormInput
                            label="Studio Moniker / Brand"
                            value={data.brand_moniker}
                            onChange={(e) =>
                                setData('brand_moniker', e.target.value)
                            }
                            error={errors.brand_moniker}
                            required
                        />
                    </div>

                    <FormInput
                        label="Professional Headline"
                        value={data.headline}
                        onChange={(e) => setData('headline', e.target.value)}
                        error={errors.headline}
                        placeholder="Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer"
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FormInput
                            label="Geographic Location"
                            value={data.location}
                            onChange={(e) =>
                                setData('location', e.target.value)
                            }
                            error={errors.location}
                            required
                        />
                        <FormInput
                            label="Official Contact Email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                            required
                        />
                        <FormInput
                            label="Direct Phone / WhatsApp"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={errors.phone}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormInput
                            label="Published Years of Experience"
                            value={data.published_experience}
                            onChange={(e) =>
                                setData('published_experience', e.target.value)
                            }
                            error={errors.published_experience}
                            placeholder="e.g. Over 5 years crafting resilient web applications"
                        />
                        <FormInput
                            label="Resume URL"
                            value={data.resume_url}
                            onChange={(e) =>
                                setData('resume_url', e.target.value)
                            }
                            error={errors.resume_url}
                            placeholder="/resume.pdf"
                        />
                    </div>

                    <FormCheckbox
                        label="Available for Hire & Commissions"
                        description="Displays the active availability indicator on the public portfolio."
                        checked={data.is_available_for_hire}
                        onChange={(e) =>
                            setData('is_available_for_hire', e.target.checked)
                        }
                    />
                </div>

                {/* Biography & Philosophy */}
                <div className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center gap-3 border-b border-[#202020] pb-3">
                        <ShieldCheck size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Editorial Biography &amp; Creative Creed
                        </h2>
                    </div>

                    <FormTextarea
                        label="Biography Excerpt (Scene II & Editorial Dossier)"
                        value={data.bio}
                        onChange={(e) => setData('bio', e.target.value)}
                        error={errors.bio}
                        rows={4}
                        required
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormTextarea
                            label="Developer Profile Introduction"
                            value={data.developer_intro}
                            onChange={(e) =>
                                setData('developer_intro', e.target.value)
                            }
                            error={errors.developer_intro}
                            rows={3}
                        />
                        <FormTextarea
                            label="Photography Archive Introduction"
                            value={data.photography_intro}
                            onChange={(e) =>
                                setData('photography_intro', e.target.value)
                            }
                            error={errors.photography_intro}
                            rows={3}
                        />
                    </div>

                    <FormTextarea
                        label="Creative Philosophy & Core Engineering Creed"
                        value={data.creative_philosophy}
                        onChange={(e) =>
                            setData('creative_philosophy', e.target.value)
                        }
                        error={errors.creative_philosophy}
                        rows={3}
                        helperText="Published in monograph prologue and portfolio colophon."
                    />
                </div>

                {/* Archival Portrait Asset Upload & Live Preview */}
                <div className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-6">
                    <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <ImageIcon size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Archival Portrait Asset
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#777777]">
                            Displayed on Homepage Identity &amp; /about
                        </span>
                    </div>

                    <div className="flex flex-col items-start gap-6 sm:flex-row">
                        {/* Live Portrait Preview */}
                        <div className="relative flex h-40 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#2a2a2a] bg-[#0b0b0b]">
                            {!previewError && activePortraitSrc ? (
                                <img
                                    src={activePortraitSrc}
                                    alt={data.full_name}
                                    onError={() => setPreviewError(true)}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="space-y-1 p-3 text-center">
                                    <ImageIcon
                                        size={20}
                                        className="mx-auto text-[#555555]"
                                    />
                                    <span className="block font-mono text-[10px] text-[#666666]">
                                        No Preview
                                    </span>
                                </div>
                            )}
                            {portraitPreview && (
                                <span className="absolute right-1.5 bottom-1.5 left-1.5 rounded border border-emerald-800/60 bg-emerald-950/90 py-0.5 text-center font-mono text-[9px] text-emerald-300 uppercase">
                                    New Upload Ready
                                </span>
                            )}
                        </div>

                        {/* Upload Control + Direct Path */}
                        <div className="w-full flex-1 space-y-4">
                            <div className="space-y-2.5 rounded-lg border border-dashed border-[#303030] bg-[#171717] p-4">
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="portrait-file-upload"
                                        className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#f4f4f5] uppercase"
                                    >
                                        <Upload size={13} />
                                        <span>Upload New Portrait Image</span>
                                    </label>
                                    {data.portrait_file && (
                                        <button
                                            type="button"
                                            onClick={clearSelectedPortraitFile}
                                            className="flex items-center gap-1 font-mono text-[10px] text-rose-400 hover:text-rose-300"
                                        >
                                            <X size={11} />
                                            <span>Clear</span>
                                        </button>
                                    )}
                                </div>

                                <input
                                    id="portrait-file-upload"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    onChange={handlePortraitFileChange}
                                    className="w-full cursor-pointer font-mono text-xs text-[#8e8e93] file:mr-3 file:rounded file:border-0 file:bg-[#242424] file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-[#f4f4f5] hover:file:bg-[#303030]"
                                />

                                <p className="font-mono text-[10px] text-[#777777]">
                                    Supports JPG, PNG, WEBP, AVIF up to 15 MB.
                                    Uploaded files are stored securely via
                                    Laravel Storage and updated immediately on
                                    the public portfolio.
                                </p>

                                {errors.portrait_file && (
                                    <p className="font-mono text-[11px] text-rose-400">
                                        {errors.portrait_file}
                                    </p>
                                )}
                            </div>

                            <FormInput
                                label="Or Active Portrait Path / URL"
                                value={data.portrait_image}
                                onChange={(e) => {
                                    setPreviewError(false);
                                    setData('portrait_image', e.target.value);
                                }}
                                error={errors.portrait_image}
                                helperText="Automatically replaced when you upload a new portrait file above."
                            />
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
                        Save Profile Records
                    </Button>
                </div>
            </form>
        </ControlRoomLayout>
    );
}
