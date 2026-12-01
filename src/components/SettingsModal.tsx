import type { SettingsState } from '../types/game';
import { Modal } from './Modal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SettingsState;
  onUpdateSettings: (partial: Partial<SettingsState>) => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-zinc-200 dark:border-zinc-800 last:border-b-0">
      <div>
        <label htmlFor={id} className="text-sm font-semibold block cursor-pointer">
          {label}
        </label>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          checked ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}: SettingsModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings">
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        <ToggleRow
          id="setting-dark-theme"
          label="Dark Theme"
          description="Switch between light and dark appearance"
          checked={settings.theme === 'dark'}
          onChange={(isDark) =>
            onUpdateSettings({ theme: isDark ? 'dark' : 'light' })
          }
        />
        <ToggleRow
          id="setting-high-contrast"
          label="High Contrast Mode"
          description="Colorblind-friendly orange & blue tile palette"
          checked={settings.highContrast}
          onChange={(highContrast) => onUpdateSettings({ highContrast })}
        />
        <ToggleRow
          id="setting-word-chain"
          label="Word Chain Mode"
          description="Today's word starts with the last letter of yesterday's word"
          checked={settings.wordChainMode}
          onChange={(wordChainMode) => onUpdateSettings({ wordChainMode })}
        />
      </div>
    </Modal>
  );
}
