import { Sheet } from './Sheet';
import { PrimaryButton } from './controls';

export interface ConfirmSpec {
  title: string;
  text: string;
  confirm: string;
  danger?: boolean;
  onConfirm(): void;
}

export function ConfirmSheet({ spec, onClose }: { spec: ConfirmSpec | null; onClose(): void }) {
  return (
    <Sheet open={!!spec} onClose={onClose} title={spec?.title ?? ''}>
      <p className="pb-5 text-[15px] text-ink-2">{spec?.text}</p>
      <div className="space-y-2 pb-1">
        <PrimaryButton
          tone={spec?.danger ? 'danger' : 'ink'}
          onClick={() => {
            spec?.onConfirm();
            onClose();
          }}
        >
          {spec?.confirm}
        </PrimaryButton>
        <PrimaryButton tone="soft" onClick={onClose}>Cancelar</PrimaryButton>
      </div>
    </Sheet>
  );
}
