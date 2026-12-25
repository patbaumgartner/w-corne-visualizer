import type React from 'react';
import type { Layer } from '../types';
import { PHYSICAL_LAYOUT } from '../data/physicalLayout';
import { Key } from './Key';
import './Keyboard.css';

interface KeyboardProps {
  currentLayer: Layer;
  currentLayerIndex: number;
  allLayers: Layer[];
  activeKeys: Set<string>;
  onLayerChange: (index: number) => void;
  highlightKeyId?: string | null;
}

export const Keyboard: React.FC<KeyboardProps> = ({
  currentLayer,
  currentLayerIndex,
  allLayers,
  activeKeys,
  onLayerChange,
  highlightKeyId,
}) => {
  return (
    <div className="keyboard-wrapper">
      {/* Layer Selector Tabs */}
      <div className="layer-tabs">
        {allLayers.map((layer, index) => (
          <button
            key={layer.id}
            type="button"
            className={`layer-tab ${index === currentLayerIndex ? 'active' : ''}`}
            aria-pressed={index === currentLayerIndex}
            onClick={(e) => {
              // A mouse-clicked button should not keep focus: leaving it there
              // would let Space/Enter during a typing exercise re-trigger it.
              // Keyboard activation (detail === 0) keeps focus for navigation.
              if (e.detail > 0) e.currentTarget.blur();
              onLayerChange(index);
            }}
          >
            <span className="layer-tab-number">{index}</span>
            <span className="layer-tab-name">{layer.name}</span>
          </button>
        ))}
      </div>

      <div className="keyboard-base">
        <div className="keyboard-layout">
          {PHYSICAL_LAYOUT.map((pos) => {
            const binding = currentLayer.bindings[pos.id];
            const isActive = activeKeys.has(pos.id);
            const isHighlighted = highlightKeyId === pos.id;

            return (
              <Key
                key={pos.id}
                x={pos.x}
                y={pos.y}
                width={pos.w}
                height={pos.h}
                rotation={pos.rotation}
                isActive={isActive}
                isHighlighted={isHighlighted}
                label={binding?.label}
                subLabel={binding?.subLabel}
                isThumb={pos.id.includes('_T')}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
