import { AnimatePresence, motion } from 'motion/react';
import { HERITAGE_EASE, MUSEUM_SPRING } from '../motion/HeritageMotion';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: HERITAGE_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292821]/55 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={MUSEUM_SPRING}
            className="w-full max-w-md rounded-2xl border-2 border-[#C49A45]/60 bg-[#F8F3E8] p-6 space-y-4 shadow-2xl text-[#292821]"
          >
            <h3
              id="confirm-dialog-title"
              className="font-display text-xl font-bold text-[#292821]"
            >
              {title}
            </h3>
            <p className="text-sm text-[#594638] leading-relaxed">{description}</p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onCancel}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#C49A45]/50 bg-[#EFE3CD] text-[#594638] hover:text-[#292821] hover:border-[#713B36] transition-colors"
              >
                {cancelLabel}
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onConfirm}
                className="heritage-shine px-4 py-2 text-xs font-bold rounded-lg bg-[#A95636] hover:bg-[#713B36] text-[#F8F3E8] transition-colors shadow-xs"
              >
                {confirmLabel}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
