import { createInertiaApp } from '@inertiajs/react';
import { lazy, Suspense, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

// Sonner is only needed once a toast is shown (no page calls toast() yet),
// so keep it out of the entry chunk and load it in parallel with the page.
const AppToaster = lazy(() => import('./components/ui/toast').then((module) => ({ default: module.AppToaster })));

createInertiaApp({
    title: (title) => (title ? `${title} · Codexa MM` : 'Codexa MM'),
    resolve: async (name) => {
        const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');
        const page = await pages[`./pages/${name}.tsx`]();
        return page.default;
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <>
                <App {...props} />
                <Suspense fallback={null}>
                    <AppToaster />
                </Suspense>
            </>,
        );
    },
    progress: {
        color: '#2563eb',
    },
});
