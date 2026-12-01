import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    Button,
} from '../../components/admin/FormControls';
import { Save, Globe, Share2 } from 'lucide-react';

interface SeoManagerProps {
    seo: {
        seo_title: string;
        seo_description: string;
        seo_keywords: string;
        seo_og_image: string;
        seo_canonical_url: string;
        seo_og_type: string;
        seo_og_site_name: string;
        seo_twitter_card: string;
        seo_twitter_handle: string;
    };
}

export default function SeoManager({ seo }: SeoManagerProps) {
    const { data, setData, post, processing, errors } = useForm({
        seo_title: seo.seo_title || '',
        seo_description: seo.seo_description || '',
        seo_keywords: seo.seo_keywords || '',
        seo_og_image: seo.seo_og_image || '',
        seo_canonical_url: seo.seo_canonical_url || '',
        seo_og_type: seo.seo_og_type || 'website',
        seo_og_site_name: seo.seo_og_site_name || '',
        seo_twitter_card: seo.seo_twitter_card || 'summary_large_image',
        seo_twitter_handle: seo.seo_twitter_handle || '',
        og_image_file: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/seo', { preserveScroll: true });
    };

    return (
        <ControlRoomLayout
            title="SEO & Social Metadata Manager"
            subtitle="Configure search engine metadata, Open Graph cards, canonical URLs, and social sharing tags."
            actions={
                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    loading={processing}
                    icon={<Save size={14} />}
                >
                    Save SEO Metadata
                </Button>
            }
        >
            <Head title="SEO Manager — Sajnush Control Room" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 lg:col-span-7"
                >
                    <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                        <div className="flex items-center gap-2.5 border-b border-[#202020] pb-3">
                            <Globe size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Search Engine Directives
                            </h2>
                        </div>

                        <FormInput
                            label="SEO Title"
                            value={data.seo_title}
                            onChange={(e) =>
                                setData('seo_title', e.target.value)
                            }
                            error={errors.seo_title}
                            helperText={`${data.seo_title.length} / 60 recommended characters`}
                            required
                        />

                        <FormTextarea
                            label="Meta Description"
                            value={data.seo_description}
                            onChange={(e) =>
                                setData('seo_description', e.target.value)
                            }
                            error={errors.seo_description}
                            rows={3}
                            helperText={`${data.seo_description.length} / 160 recommended characters`}
                        />

                        <FormInput
                            label="Meta Keywords (Comma-separated)"
                            value={data.seo_keywords}
                            onChange={(e) =>
                                setData('seo_keywords', e.target.value)
                            }
                            error={errors.seo_keywords}
                        />

                        <FormInput
                            label="Canonical URL"
                            type="url"
                            value={data.seo_canonical_url}
                            onChange={(e) =>
                                setData('seo_canonical_url', e.target.value)
                            }
                            error={errors.seo_canonical_url}
                            placeholder="https://sajnushhossain.info"
                        />
                    </div>

                    <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                        <div className="flex items-center gap-2.5 border-b border-[#202020] pb-3">
                            <Share2 size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Open Graph & Social Sharing
                            </h2>
                        </div>

                        <FormInput
                            label="Open Graph Image URL / Path"
                            value={data.seo_og_image}
                            onChange={(e) =>
                                setData('seo_og_image', e.target.value)
                            }
                            error={errors.seo_og_image}
                            placeholder="/storage/media/optimized/..."
                        />

                        <div className="space-y-1.5 rounded border border-[#262626] bg-[#171717] p-3">
                            <label className="block font-mono text-[11px] tracking-wider text-[#a1a1aa] uppercase">
                                Or Upload Open Graph Share Image (1200×630
                                recommended)
                            </label>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                onChange={(e) =>
                                    setData(
                                        'og_image_file',
                                        e.target.files?.[0] || null,
                                    )
                                }
                                className="w-full cursor-pointer text-xs text-[#8e8e93] file:mr-3 file:rounded file:border-0 file:bg-[#222222] file:px-3 file:py-1 file:font-mono file:text-xs file:text-[#f4f4f5] hover:file:bg-[#2c2c2c]"
                            />
                            {errors.og_image_file && (
                                <p className="font-mono text-[11px] text-rose-400">
                                    {errors.og_image_file}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <FormInput
                                label="OG Site Name"
                                value={data.seo_og_site_name}
                                onChange={(e) =>
                                    setData('seo_og_site_name', e.target.value)
                                }
                            />
                            <FormSelect
                                label="Twitter / X Card"
                                value={data.seo_twitter_card}
                                onChange={(e) =>
                                    setData('seo_twitter_card', e.target.value)
                                }
                                options={[
                                    {
                                        value: 'summary_large_image',
                                        label: 'Large Image Summary',
                                    },
                                    {
                                        value: 'summary',
                                        label: 'Compact Summary',
                                    },
                                ]}
                            />
                            <FormInput
                                label="Twitter / X Handle"
                                value={data.seo_twitter_handle}
                                onChange={(e) =>
                                    setData(
                                        'seo_twitter_handle',
                                        e.target.value,
                                    )
                                }
                                placeholder="@sajnush"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            variant="primary"
                            loading={processing}
                            icon={<Save size={14} />}
                        >
                            Save SEO Metadata
                        </Button>
                    </div>
                </form>

                {/* Live Search & Social Card Preview */}
                <div className="space-y-6 lg:col-span-5">
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="font-mono text-[10px] tracking-widest text-[#666666] uppercase">
                            Search Engine Snippet Preview
                        </div>
                        <div className="space-y-1.5 rounded border border-[#1e1e1e] bg-[#0b0b0b] p-4">
                            <div className="truncate font-mono text-[11px] text-[#777777]">
                                {data.seo_canonical_url ||
                                    'https://sajnushhossain.info'}
                            </div>
                            <div className="text-base leading-snug font-medium text-[#e4e4e7]">
                                {data.seo_title || 'Portfolio Title'}
                            </div>
                            <div className="line-clamp-3 text-xs leading-relaxed text-[#8e8e93]">
                                {data.seo_description ||
                                    'Add a concise meta description to control how your portfolio appears in search results.'}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="font-mono text-[10px] tracking-widest text-[#666666] uppercase">
                            Open Graph Social Share Card
                        </div>
                        <div className="overflow-hidden rounded border border-[#222222] bg-[#0b0b0b]">
                            <div className="flex aspect-[1.91/1] items-center justify-center overflow-hidden bg-[#141414]">
                                {data.seo_og_image ? (
                                    <img
                                        src={data.seo_og_image}
                                        alt="Open Graph preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="font-mono text-[11px] text-[#555555]">
                                        No Open Graph Image Set
                                    </span>
                                )}
                            </div>
                            <div className="space-y-1 border-t border-[#1e1e1e] p-4">
                                <div className="font-mono text-[10px] text-[#666666] uppercase">
                                    {data.seo_og_site_name || 'AYESHA.SH'}
                                </div>
                                <div className="truncate text-sm font-medium text-[#f4f4f5]">
                                    {data.seo_title || 'Portfolio Title'}
                                </div>
                                <div className="line-clamp-2 text-xs text-[#8e8e93]">
                                    {data.seo_description ||
                                        'Meta description preview'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ControlRoomLayout>
    );
}
