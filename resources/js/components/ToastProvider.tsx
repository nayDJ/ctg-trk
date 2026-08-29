import { Toast } from '@base-ui/react/toast';
import { CircleCheck, Info, AlertTriangle, XCircle, Circle } from 'lucide-react';
import { generateId } from '@base-ui/utils/generateId';

type ToastType = 'success' | 'info' | 'warning' | 'error';

interface ToastManagerEvent {
    action: 'add' | 'close' | 'update' | 'promise';
    options: any;
}

function createToastManager() {
    const listeners = new Set<(data: ToastManagerEvent) => void>();
    function emit(data: ToastManagerEvent) {
        listeners.forEach((l) => l(data));
    }
    return {
        ' subscribe'(listener: (data: ToastManagerEvent) => void) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        add(options: any) {
            const id = options.id || generateId('toast');
            emit({ action: 'add', options: { ...options, id, transitionStatus: 'starting' } });
            return id;
        },
        close(id?: string) {
            emit({ action: 'close', options: { id } });
        },
        update(id: string, updates: any) {
            emit({ action: 'update', options: { ...updates, id } });
        },
        promise<T>(promiseValue: T, _options: any): T {
            return promiseValue;
        },
    };
}

export const toast = createToastManager();

const iconMap: Record<string, React.ReactNode> = {
    success: <CircleCheck className="size-[18px] text-success" />,
    info: <Info className="size-[18px] text-info" />,
    warning: <AlertTriangle className="size-[18px] text-warning" />,
    error: <XCircle className="size-[18px] text-danger" />,
};

const bgMap: Record<string, string> = {
    success: 'bg-success-bg border-success/30',
    info: 'bg-info/10 border-info/30',
    warning: 'bg-warning-bg border-warning/30',
    error: 'bg-danger/10 border-danger/30',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
    return (
        <Toast.Provider toastManager={toast} timeout={4000} limit={3}>
            {children}
            <Toast.Portal>
                <Toast.Viewport className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 w-[360px]">
                    <ToastList />
                </Toast.Viewport>
            </Toast.Portal>
        </Toast.Provider>
    );
}

function ToastList() {
    const { toasts } = Toast.useToastManager();
    return toasts.map((t) => (
        <Toast.Root
            key={t.id}
            toast={t}
            className={`flex items-center gap-3 rounded-[10px] border px-4 py-3 shadow-lg ${bgMap[t.type ?? ''] ?? 'bg-surface-container border-border'}`}
        >
            <Toast.Content className="flex items-center gap-3">
                {iconMap[t.type ?? ''] ?? <Circle className="size-[18px] text-text-muted" />}
                <Toast.Description className="text-sm text-foreground" />
            </Toast.Content>
            <Toast.Close className="ml-auto flex size-4 items-center justify-center text-text-muted opacity-50 hover:opacity-100">✕</Toast.Close>
        </Toast.Root>
    ));
}
