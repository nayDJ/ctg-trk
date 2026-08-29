import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface CameraCaptureProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCapture: (file: File) => void;
}

export default function CameraCapture({ open, onOpenChange, onCapture }: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [blob, setBlob] = useState<Blob | null>(null);
    const [error, setError] = useState<string | null>(null);

    const startCamera = useCallback(async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (e: unknown) {
            if (e instanceof DOMException) {
                if (e.name === 'NotAllowedError') {
                    setError('Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser.');
                } else if (e.name === 'NotFoundError') {
                    setError('Tidak ada kamera yang ditemukan pada perangkat ini.');
                } else {
                    setError('Gagal mengakses kamera: ' + e.message);
                }
            } else {
                setError('Gagal mengakses kamera.');
            }
        }
    }, []);

    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
    }, []);

    useEffect(() => {
        if (open) {
            setPreview(null);
            setBlob(null);
            startCamera();
        } else {
            stopCamera();
        }
        return stopCamera;
    }, [open, startCamera, stopCamera]);

    const capture = () => {
        const video = videoRef.current;
        if (!video) return;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')!.drawImage(video, 0, 0);
        canvas.toBlob((b) => {
            if (!b) return;
            setBlob(b);
            setPreview(URL.createObjectURL(b));
        }, 'image/jpeg', 0.9);
    };

    const useCapture = () => {
        if (!blob) return;
        const file = new File([blob], `foto_${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
        onOpenChange(false);
    };

    const retake = () => {
        if (preview) URL.revokeObjectURL(preview);
        setPreview(null);
        setBlob(null);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg" showCloseButton>
                <DialogHeader>
                    <DialogTitle>📷 Ambil Foto</DialogTitle>
                    <DialogDescription>Arahkan kamera ke objek yang ingin difoto.</DialogDescription>
                </DialogHeader>

                {error ? (
                    <p className="rounded-[8px] bg-danger/10 p-3 text-sm text-danger">{error}</p>
                ) : preview ? (
                    <img src={preview} alt="Hasil foto" className="w-full rounded-lg object-cover" />
                ) : (
                    <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-lg bg-black object-cover" />
                )}

                <div className="flex justify-end gap-2">
                    {preview ? (
                        <>
                            <Button type="button" variant="outline" onClick={retake}>
                                Ulang
                            </Button>
                            <Button type="button" onClick={useCapture}>
                                Gunakan Foto
                            </Button>
                        </>
                    ) : (
                        <Button type="button" onClick={capture} disabled={!!error}>
                            🔴 Ambil Foto
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
