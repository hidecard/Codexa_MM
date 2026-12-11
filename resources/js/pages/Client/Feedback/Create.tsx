import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Send, Star } from 'lucide-react';
import { ClientEmpty, ClientPage, PortalCard } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

type Props = {
    projects?: { id: number; title: string }[];
    flash?: { success?: string | null; error?: string | null };
};

export default function Create({ projects = [], flash }: Props) {
    const form = useForm({ project_id: '', rating: 5, comment: '' });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post('/client/feedback');
    };

    return (
        <ClientPage title="Give feedback" description="Rate a completed project or one that is ready for your review.">
            <Head title="Give Feedback" />
            <div className="mt-8">
                <Link
                    href="/client/feedback"
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <ArrowLeft className="size-4" /> All feedback
                </Link>
            </div>
            {flash?.error && (
                <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                    {flash.error}
                </p>
            )}
            {projects.length === 0 ? (
                <div className="mt-8">
                    <ClientEmpty
                        title="No projects ready for feedback"
                        description="Feedback can be given on projects that are completed or in client review. None of your projects are at that stage yet."
                    />
                </div>
            ) : (
                <PortalCard className="mt-6 max-w-2xl">
                    <CardContent className="p-6">
                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label htmlFor="feedback-project" className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Project
                                </label>
                                <select
                                    id="feedback-project"
                                    value={form.data.project_id}
                                    onChange={(event) => form.setData('project_id', event.target.value)}
                                    className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    required
                                >
                                    <option value="">Select a project…</option>
                                    {projects.map((project) => (
                                        <option key={project.id} value={project.id}>
                                            {project.title}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.project_id && (
                                    <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.project_id}
                                    </p>
                                )}
                            </div>
                            <div>
                                <span className="mb-1.5 block text-sm font-medium text-slate-700">Rating</span>
                                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            role="radio"
                                            aria-checked={form.data.rating === value}
                                            aria-label={`${value} star${value > 1 ? 's' : ''}`}
                                            onClick={() => form.setData('rating', value)}
                                            className="rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        >
                                            <Star className={`size-7 ${value <= form.data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm font-semibold text-slate-600">{form.data.rating} / 5</span>
                                </div>
                                {form.errors.rating && (
                                    <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.rating}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="feedback-comment" className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Comment (optional)
                                </label>
                                <Textarea
                                    id="feedback-comment"
                                    value={form.data.comment}
                                    onChange={(event) => form.setData('comment', event.target.value)}
                                    placeholder="What went well? What could we improve?"
                                />
                                {form.errors.comment && (
                                    <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.comment}
                                    </p>
                                )}
                            </div>
                            <div className="flex justify-end gap-3">
                                <Link
                                    href="/client/feedback"
                                    className="inline-flex h-10 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                    Cancel
                                </Link>
                                <Button type="submit" disabled={form.processing || !form.data.project_id}>
                                    <Send className="size-4" /> Submit feedback
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </PortalCard>
            )}
        </ClientPage>
    );
}
