import React from 'react';

export interface Device {
  label: string;
  width: number;
  height: number;
}

interface DeviceSelectorProps {
  devices: Device[];
  selectedDevice: Device;
  onDeviceChange: (device: Device) => void;
  customWidth?: number;
  customHeight?: number;
  onCustomWidthChange?: (width: number) => void;
  onCustomHeightChange?: (height: number) => void;
}

export default function DeviceSelector({
  devices,
  selectedDevice,
  onDeviceChange,
  customWidth = 400,
  customHeight = 800,
  onCustomWidthChange,
  onCustomHeightChange,
}: DeviceSelectorProps) {
  const isCustom = selectedDevice.label === 'Personalizado';

  return (
    <div className="flex items-center gap-3">
      <select
        value={selectedDevice.label}
        onChange={(e) => {
          const device = devices.find((d) => d.label === e.target.value);
          if (device) onDeviceChange(device);
        }}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {devices.map((d) => (
          <option key={d.label} value={d.label}>
            {d.label} {d.width ? `(${d.width}×${d.height})` : ''}
          </option>
        ))}
      </select>

      {isCustom && (
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={customWidth}
            onChange={(e) => onCustomWidthChange?.(Number(e.target.value))}
            min={200}
            max={1200}
            className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Largura"
          />
          <span className="text-gray-500 text-sm">×</span>
          <input
            type="number"
            value={customHeight}
            onChange={(e) => onCustomHeightChange?.(Number(e.target.value))}
            min={400}
            max={2000}
            className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Altura"
          />
        </div>
      )}
    </div>
  );
}