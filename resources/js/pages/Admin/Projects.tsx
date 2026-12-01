import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Plus,
    Edit2,
    Trash2,
    Code2,
    ExternalLink,
    GitBranch,
    Star,
    Eye,
} from 'lucide-react';
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';

interface ProjectImage {
    id: number;
    image_path: string;
    caption: string | null;
    is_cover: boolean;
}

interface Project {
    id: number;
    slug: string;
    title: string;
    category: string;
    role: string | null;
    description: string;
    objectives?: string | null;
    case_study: string | null;
    problem: string | null;
    solution: string | null;
    technologies: string[] | null;
    client: string | null;
    url: string | null;
    github_url: string | null;
    image: string | null;
    status: string;
    publish_status?: string;
    is_featured: boolean;
    is_published: boolean;
    sort_order: number;
    images?: ProjectImage[];
}

interface ProjectsProps {
    projects: Project[];
}

export default function Projects({ projects }: ProjectsProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editProject, setEditProject] = useState<Project | null>(null);
    const [deleteProject, setDeleteProject] = useState<Project | null>(null);

    const addForm = useForm({
        title: '',
        category: 'Web Development',
        role: '',
        description: '',
        objectives: '',
        case_study: '',
        problem: '',
        solution: '',
        technologies: '',
        client: '',
        url: '',
        github_url: '',
        image: '',
        image_file: null as File | null,
        screenshots: [] as File[],
        status: 'completed',
        is_featured: false,
        is_published: true,
        sort_order: (projects.length || 0) + 1,
    });

    const editForm = useForm({
        title: '',
        category: '',
        role: '',
        description: '',
        objectives: '',
        case_study: '',
        problem: '',
        solution: '',
        technologies: '',
        client: '',
        url: '',
        github_url: '',
        image: '',
        image_file: null as File | null,
        screenshots: [] as File[],
        status: 'completed',
        is_featured: false,
        is_published: true,
        sort_order: 1,
    });

    const deleteForm = useForm();

    const openEdit = (project: Project) => {
        setEditProject(project);
        editForm.setData({
            title: project.title,
            category: project.category,
            role: project.role || '',
            description: project.description,
            objectives: project.objectives || '',
            case_study: project.case_study || '',
            problem: project.problem || '',
            solution: project.solution || '',
            technologies: Array.isArray(project.technologies)
                ? project.technologies.join(', ')
                : '',
            client: project.client || '',
            url: project.url || '',
            github_url: project.github_url || '',
            image: project.image || '',
            image_file: null,
            screenshots: [],
            status: project.status || 'completed',
            is_featured: project.is_featured,
            is_published: project.is_published,
            sort_order: project.sort_order || 1,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/projects', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editProject) return;
        editForm.put(`/admin/projects/${editProject.id}`, {
            onSuccess: () => setEditProject(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteProject) return;
        deleteForm.delete(`/admin/projects/${deleteProject.id}`, {
            onSuccess: () => setDeleteProject(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Development Projects"
            subtitle={`Managing ${projects.length} verified software engineering showcases in database.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Development Project
                </Button>
            }
        >
            <Head title="Projects — Sajnush Control Room" />

            {/* Projects List */}
            <div className="space-y-4">
                {projects.map((proj) => (
                    <div
                        key={proj.id}
                        className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 transition-colors hover:border-[#333333]"
                    >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded border border-[#282828] bg-[#171717] text-[#8e8e93]">
                                    <Code2 size={20} />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-mono text-sm font-medium wrap-break-word text-[#f4f4f5] sm:text-base">
                                            {proj.title}
                                        </h3>
                                        {proj.is_featured && (
                                            <Star
                                                size={12}
                                                className="fill-amber-400 text-amber-400"
                                            />
                                        )}
                                        <PublishStatusControl
                                            type="project"
                                            id={proj.id}
                                            status={proj.publish_status}
                                            isPublishedFallback={
                                                proj.is_published
                                            }
                                        />
                                        <span className="rounded border border-[#262626] bg-[#1c1c1c] px-1.5 py-0.5 font-mono text-[9px] text-[#8e8e93] uppercase">
                                            {proj.status || 'completed'}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 font-mono text-xs text-[#8e8e93]">
                                        {proj.category} &middot; Role:{' '}
                                        {proj.role || 'Software Architect'}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href={`/admin/preview/project/${proj.id}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#d4d4d8] transition-colors hover:bg-[#202020] hover:text-white"
                                    title="Preview Project Before Publishing"
                                >
                                    <Eye size={11} />
                                    <span>Preview</span>
                                </a>
                                {proj.url && (
                                    <a
                                        href={proj.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93] transition-colors hover:bg-[#202020] hover:text-white"
                                    >
                                        <span>Demo</span>
                                        <ExternalLink size={11} />
                                    </a>
                                )}
                                {proj.github_url && (
                                    <a
                                        href={proj.github_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93] transition-colors hover:bg-[#202020] hover:text-white"
                                    >
                                        <span>Code</span>
                                        <GitBranch size={11} />
                                    </a>
                                )}
                                <button
                                    onClick={() => openEdit(proj)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-[#f4f4f5]"
                                    title="Edit Project"
                                >
                                    <Edit2 size={13} />
                                </button>
                                <button
                                    onClick={() => setDeleteProject(proj)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1.5 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                    title="Delete Project"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>

                        <p className="font-mono text-xs leading-relaxed text-[#a0a0a5]">
                            {proj.description}
                        </p>

                        {(proj.problem || proj.solution) && (
                            <div className="grid grid-cols-1 gap-3 pt-2 font-mono text-xs md:grid-cols-2">
                                {proj.problem && (
                                    <div className="rounded border border-[#222222] bg-[#151515] p-3">
                                        <span className="mb-1 block text-[10px] font-semibold tracking-wider text-rose-400 uppercase">
                                            Architectural Challenge
                                        </span>
                                        <span className="text-[11px] leading-relaxed text-[#8e8e93]">
                                            {proj.problem}
                                        </span>
                                    </div>
                                )}
                                {proj.solution && (
                                    <div className="rounded border border-[#222222] bg-[#151515] p-3">
                                        <span className="mb-1 block text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                                            Engineering Solution
                                        </span>
                                        <span className="text-[11px] leading-relaxed text-[#8e8e93]">
                                            {proj.solution}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {proj.technologies && proj.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-2">
                                {proj.technologies.map((tech, idx) => (
                                    <span
                                        key={idx}
                                        className="rounded border border-[#2a2a2a] bg-[#171717] px-2 py-0.5 font-mono text-[10px] text-[#8e8e93]"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Project Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Publish Development Project"
                subtitle="Document architecture, case study, and screenshots in database."
                maxWidth="xl"
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Project Title"
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        placeholder="e.g. Distributed Task Orchestrator"
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormSelect
                            label="Category"
                            value={addForm.data.category}
                            onChange={(e) =>
                                addForm.setData('category', e.target.value)
                            }
                            options={[
                                {
                                    value: 'Web Development',
                                    label: 'Web Development',
                                },
                                {
                                    value: 'Full-Stack Architecture',
                                    label: 'Full-Stack Architecture',
                                },
                                {
                                    value: 'Content Management',
                                    label: 'Content Management',
                                },
                                {
                                    value: 'Creative Technology',
                                    label: 'Creative Technology',
                                },
                            ]}
                        />
                        <FormSelect
                            label="Project Status"
                            value={addForm.data.status}
                            onChange={(e) =>
                                addForm.setData('status', e.target.value)
                            }
                            options={[
                                { value: 'completed', label: 'Completed' },
                                {
                                    value: 'active',
                                    label: 'Active Development',
                                },
                                { value: 'archived', label: 'Archived' },
                            ]}
                        />
                        <FormInput
                            label="Engineering Role"
                            value={addForm.data.role}
                            onChange={(e) =>
                                addForm.setData('role', e.target.value)
                            }
                            placeholder="e.g. Lead Full-Stack Architect"
                        />
                    </div>

                    <FormInput
                        label="Technologies (Comma-separated)"
                        value={addForm.data.technologies}
                        onChange={(e) =>
                            addForm.setData('technologies', e.target.value)
                        }
                        placeholder="React 19, TypeScript, Laravel 13, Redis, Tailwind"
                    />

                    <FormTextarea
                        label="Project Short Overview"
                        value={addForm.data.description}
                        onChange={(e) =>
                            addForm.setData('description', e.target.value)
                        }
                        placeholder="Core capabilities, operational footprint, design methodology..."
                        required
                    />

                    <FormTextarea
                        label="Project Objectives"
                        value={addForm.data.objectives}
                        onChange={(e) =>
                            addForm.setData('objectives', e.target.value)
                        }
                        placeholder="Real technical and product goals for this project..."
                        rows={2}
                    />

                    <FormTextarea
                        label="Full Case Study (Dossier Technical Analysis)"
                        value={addForm.data.case_study}
                        onChange={(e) =>
                            addForm.setData('case_study', e.target.value)
                        }
                        placeholder="Deep dive into system invariants, trade-offs, and architecture decisions..."
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormTextarea
                            label="The Problem"
                            value={addForm.data.problem}
                            onChange={(e) =>
                                addForm.setData('problem', e.target.value)
                            }
                            placeholder="Legacy bottlenecks, throughput limitations..."
                        />
                        <FormTextarea
                            label="The Solution"
                            value={addForm.data.solution}
                            onChange={(e) =>
                                addForm.setData('solution', e.target.value)
                            }
                            placeholder="Engineered cache layer, optimistic mutations..."
                        />
                    </div>

                    {/* Screenshot File Uploads */}
                    <div className="space-y-1 rounded border border-[#262626] bg-[#171717] p-3">
                        <label className="block font-mono text-[11px] tracking-wider text-[#a1a1aa] uppercase">
                            Project Screenshots (Multiple Files)
                        </label>
                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => {
                                const files = Array.from(e.target.files || []);
                                addForm.setData('screenshots', files);
                            }}
                            className="w-full cursor-pointer text-xs text-[#8e8e93] file:mr-3 file:rounded file:border-0 file:bg-[#222222] file:px-3 file:py-1 file:font-mono file:text-xs file:text-[#f4f4f5] hover:file:bg-[#2c2c2c]"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Demo URL"
                            value={addForm.data.url}
                            onChange={(e) =>
                                addForm.setData('url', e.target.value)
                            }
                            placeholder="https://..."
                        />
                        <FormInput
                            label="GitHub Repository"
                            value={addForm.data.github_url}
                            onChange={(e) =>
                                addForm.setData('github_url', e.target.value)
                            }
                            placeholder="https://github.com/..."
                        />
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-6">
                        <FormCheckbox
                            label="Featured Project"
                            checked={addForm.data.is_featured}
                            onChange={(e) =>
                                addForm.setData('is_featured', e.target.checked)
                            }
                        />
                        <FormCheckbox
                            label="Publish Project (Live on Public Portfolio)"
                            checked={addForm.data.is_published}
                            onChange={(e) =>
                                addForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsAddOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={addForm.processing}
                        >
                            Save Project
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Project Modal */}
            <Modal
                isOpen={!!editProject}
                onClose={() => setEditProject(null)}
                title="Edit Development Showcase"
                subtitle="Revise technical specifications, case study, and repository references."
                maxWidth="xl"
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Project Title"
                        value={editForm.data.title}
                        onChange={(e) =>
                            editForm.setData('title', e.target.value)
                        }
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormSelect
                            label="Category"
                            value={editForm.data.category}
                            onChange={(e) =>
                                editForm.setData('category', e.target.value)
                            }
                            options={[
                                {
                                    value: 'Web Development',
                                    label: 'Web Development',
                                },
                                {
                                    value: 'Full-Stack Architecture',
                                    label: 'Full-Stack Architecture',
                                },
                                {
                                    value: 'Content Management',
                                    label: 'Content Management',
                                },
                                {
                                    value: 'Creative Technology',
                                    label: 'Creative Technology',
                                },
                            ]}
                        />
                        <FormSelect
                            label="Project Status"
                            value={editForm.data.status}
                            onChange={(e) =>
                                editForm.setData('status', e.target.value)
                            }
                            options={[
                                { value: 'completed', label: 'Completed' },
                                {
                                    value: 'active',
                                    label: 'Active Development',
                                },
                                { value: 'archived', label: 'Archived' },
                            ]}
                        />
                        <FormInput
                            label="Engineering Role"
                            value={editForm.data.role}
                            onChange={(e) =>
                                editForm.setData('role', e.target.value)
                            }
                        />
                    </div>

                    <FormInput
                        label="Technologies (Comma-separated)"
                        value={editForm.data.technologies}
                        onChange={(e) =>
                            editForm.setData('technologies', e.target.value)
                        }
                    />

                    <FormTextarea
                        label="Project Overview"
                        value={editForm.data.description}
                        onChange={(e) =>
                            editForm.setData('description', e.target.value)
                        }
                        required
                    />

                    <FormTextarea
                        label="Project Objectives"
                        value={editForm.data.objectives}
                        onChange={(e) =>
                            editForm.setData('objectives', e.target.value)
                        }
                        placeholder="Real technical and product goals for this project..."
                        rows={2}
                    />

                    <FormTextarea
                        label="Full Case Study"
                        value={editForm.data.case_study}
                        onChange={(e) =>
                            editForm.setData('case_study', e.target.value)
                        }
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormTextarea
                            label="The Problem"
                            value={editForm.data.problem}
                            onChange={(e) =>
                                editForm.setData('problem', e.target.value)
                            }
                        />
                        <FormTextarea
                            label="The Solution"
                            value={editForm.data.solution}
                            onChange={(e) =>
                                editForm.setData('solution', e.target.value)
                            }
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Demo URL"
                            value={editForm.data.url}
                            onChange={(e) =>
                                editForm.setData('url', e.target.value)
                            }
                        />
                        <FormInput
                            label="GitHub Repository"
                            value={editForm.data.github_url}
                            onChange={(e) =>
                                editForm.setData('github_url', e.target.value)
                            }
                        />
                    </div>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-6">
                        <FormCheckbox
                            label="Featured Project"
                            checked={editForm.data.is_featured}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_featured',
                                    e.target.checked,
                                )
                            }
                        />
                        <FormCheckbox
                            label="Published (Live on Public Portfolio)"
                            checked={editForm.data.is_published}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditProject(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Project
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteProject}
                onClose={() => setDeleteProject(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Project"
                message={`Are you sure you want to permanently delete [${deleteProject?.title}] and all associated screenshots from the database? This action cannot be reversed.`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
