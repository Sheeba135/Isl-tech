import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const SettingsView = () => {
  return (
    <div className="max-w-2xl">
      <h2 className="text-lg font-semibold sl-heading mb-6">Settings</h2>

      <div className="space-y-6">
        <div className="sl-surface p-6">
          <h3 className="font-semibold text-foreground mb-4">Accessibility</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="high-contrast" className="text-sm text-foreground">High Contrast Mode</Label>
              <Switch id="high-contrast" aria-label="Toggle high contrast mode" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="large-text" className="text-sm text-foreground">Large Text</Label>
              <Switch id="large-text" aria-label="Toggle large text" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="visual-alerts" className="text-sm text-foreground">Visual Alerts (no sound)</Label>
              <Switch id="visual-alerts" defaultChecked aria-label="Toggle visual alerts" />
            </div>
          </div>
        </div>

        <div className="sl-surface p-6">
          <h3 className="font-semibold text-foreground mb-4">Translation Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-download" className="text-sm text-foreground">Auto-download on completion</Label>
              <Switch id="auto-download" aria-label="Toggle auto-download" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="save-history" className="text-sm text-foreground">Save translation history</Label>
              <Switch id="save-history" defaultChecked aria-label="Toggle save history" />
            </div>
          </div>
        </div>

        <div className="sl-surface p-6">
          <h3 className="font-semibold text-foreground mb-2">About SignLearn</h3>
          <p className="text-sm sl-subtext mb-4">
            SignLearn converts educational lecture videos into Indian Sign Language (ISL) animations,
            making education accessible for deaf and hard-of-hearing students.
          </p>
          <p className="text-xs sl-subtext">Version 1.0.0 · Built with accessibility first</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
