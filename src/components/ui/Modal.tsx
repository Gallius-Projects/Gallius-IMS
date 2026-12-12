import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size: string;
  scrollUp: boolean;
}

export function Modal({ isOpen, onClose, title, children, size = 'lg', scrollUp }: ModalProps) {
  // const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    modalRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, [scrollUp]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      // ref={overlayRef}
      className="fixed inset-0 z-70 flex h-screen w-screen items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      // onClick={(e) => {
      //   if (e.target === overlayRef.current) onClose();
      // }}
    >
      <div
        className={`card animate-scale-in flex max-h-[75vh] w-full ${size === 'lg' ? 'max-w-7xl' : 'max-w-3xl'} flex-col border-2 border-white`}
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        {/* Header */}
        <div
          className="flex shrink-0 items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border)' }}
        >
          <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-all duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
              (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--accent-light)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
              (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[80vh] flex-1 overflow-y-auto px-6 py-5" ref={modalRef}>
          {/* {isSubmitting && (
            <div className="absolute inset-0 z-100 h-full w-full bg-slate-800/50">
              <div className="flex h-full w-full items-center justify-center text-white">
                Loading...
              </div>
            </div>
          )} */}
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
