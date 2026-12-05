import { Monitor, Moon, Sun } from 'lucide-react';
import { TextSize, Theme, useDisplay } from '../lib/display';
import { button, Dialog, Segmented, Switch } from './ui';

export default function DisplayPanel({ onClose }: { onClose: () => void }) {
  const { settings, update, reset } = useDisplay();

  return (
    <Dialog
      title="Display and accessibility"
      onClose={onClose}
      placement="right"
      footer={
        <button onClick={reset} className={`${button.secondary} w-full`}>
          Reset to default
        </button>
      }
    >
      <div className="space-y-7">
        <Segmented<Theme>
          legend="Theme"
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'light', label: 'Light', icon: <Sun size={16} aria-hidden /> },
            { value: 'dark', label: 'Dark', icon: <Moon size={16} aria-hidden /> },
            { value: 'system', label: 'Device', icon: <Monitor size={16} aria-hidden /> },
          ]}
        />

        <div>
          <Segmented<TextSize>
            legend="Text size"
            value={settings.textSize}
            onChange={(textSize) => update({ textSize })}
            options={[
              { value: 'default', label: 'Default' },
              { value: 'large', label: 'Large' },
              { value: 'larger', label: 'Larger' },
            ]}
          />
          <p className="mt-2 text-xs text-muted">Makes all text and buttons on the site bigger.</p>
        </div>

        <div className="divide-y divide-line rounded-xl border border-line px-4">
          <Switch
            checked={settings.highContrast}
            onChange={(highContrast) => update({ highContrast })}
            label="High contrast"
            description="Darker text, stronger borders and underlined links."
          />
          <Switch
            checked={settings.reduceMotion}
            onChange={(reduceMotion) => update({ reduceMotion })}
            label="Reduce motion"
            description="Turns off animations and sliding panels."
          />
        </div>

        <p className="text-xs text-muted">
          These settings are saved on this device. The whole shop also works with a keyboard: use Tab to move, Enter to choose and Esc to close a panel.
        </p>
      </div>
    </Dialog>
  );
}
