import { cloneElement, useState, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface ConfirmDeleteProps {
    title?: string;
    description?: ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
    children: ReactElement;
}

export function ConfirmDelete({ title = 'Hapus data?', description, confirmLabel = 'Hapus', onConfirm, children }: ConfirmDeleteProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {cloneElement(children, { onClick: (e: MouseEvent) => { e.stopPropagation(); setOpen(true); } })}
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            setOpen(false);
                            onConfirm();
                        }}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
