import React from 'react';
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
                        className={`layer-tab ${index === currentLayerIndex ? 'active' : ''}`}
                        onClick={() => onLayerChange(index)}
                        title={layer.name}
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
