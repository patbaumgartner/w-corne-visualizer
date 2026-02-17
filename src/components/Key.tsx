import React from 'react';
import './Key.css';

interface KeyProps {
    label?: string;
    subLabel?: string;
    isActive: boolean;
    isHighlighted?: boolean;
    width?: number;
    height?: number;
    rotation?: number;
    x: number;
    y: number;
    isThumb?: boolean;
}

export const Key: React.FC<KeyProps> = ({
    label,
    subLabel,
    isActive,
    isHighlighted,
    width = 1,
    height = 1,
    rotation = 0,
    x,
    y,
    isThumb
}) => {
    // Base unit size in pixels
    const u = 60;

    const style: React.CSSProperties = {
        width: `${width * u - 6}px`, // -6 for gap
        height: `${height * u - 6}px`,
        left: `${x * u}px`,
        top: `${y * u}px`,
        transform: rotation ? `rotate(${rotation}deg)` : 'none',
        position: 'absolute',
    };

    return (
        <div
            className={`key ${isActive ? 'active' : ''} ${isThumb ? 'thumb' : ''} ${isHighlighted ? 'highlighted' : ''}`}
            style={style}
        >
            <div className="key-labels">
                {subLabel && <span className="key-sublabel">{subLabel}</span>}
                <span className="key-label">{label || ''}</span>
            </div>
        </div>
    );
};
