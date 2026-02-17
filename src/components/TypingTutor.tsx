import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { Layer, CharLayerMapping } from '../types';
import { charLayerMap } from '../data/defaultLayouts';
import { resolveBinding } from '../data/vialParser';
import './TypingTutor.css';

interface TypingTutorProps {
    currentLayer: Layer;
    allLayers: Layer[];
    currentLayerIndex: number;
    onLayerChange: (index: number) => void;
    onHighlightKey: (keyId: string | null) => void;
}

// ── Exercise categories ─────────────────────────────────────────────────
type ExerciseCategory = 'letters' | 'symbols' | 'numbers' | 'programming' | 'mixed' | 'free';

const EXERCISE_TEXTS: Record<Exclude<ExerciseCategory, 'free'>, string[]> = {
    letters: [
        "the quick brown fox jumps over the lazy dog",
        "pack my box with five dozen liquor jugs",
        "how vexingly quick daft zebras jump",
        "sphinx of black quartz judge my vow",
        "the five boxing wizards jump quickly",
        "grumpy wizards make toxic brew for the evil queen",
    ],
    symbols: [
        "!@#$%^&*()",
        "{}[]()<>",
        "~`_-+=|\\",
        ";:'\",.<>/?",
        "!= == && || => ->",
        "#include <stdio.h>",
        "a + b = c; x != y;",
        "$var = @arr[0]; %hash{key}",
    ],
    numbers: [
        "0123456789",
        "42 + 17 = 59",
        "3.14159 * 2 = 6.28318",
        "100 - 37 = 63",
        "256 * 4 = 1024",
        "999 / 3 = 333",
        "12 + 34 + 56 + 78 + 90",
    ],
    programming: [
        "public void main(String[] args)",
        "const x = arr.filter(i => i > 0);",
        "if (x != null && x.length > 0) {",
        "for (int i = 0; i < n; i++) {",
        "return list.stream().map(String::trim);",
        "import { useState } from 'react';",
        "fn main() -> Result<(), Error> {",
        "SELECT * FROM users WHERE id = 42;",
    ],
    mixed: [
        "Hello, World! The answer is 42.",
        "user@example.com (555) 123-4567",
        "price = $19.99 + tax; // 7.5%",
        "if (count >= 10) { total += count * 3; }",
        "array[0] = {key: 'value', num: 42};",
        "git commit -m 'fix: resolve #123'",
    ],
};

const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
    letters: 'Letters',
    symbols: 'Symbols',
    numbers: 'Numbers',
    programming: 'Code',
    mixed: 'Mixed',
    free: 'Free Type',
};

export const TypingTutor: React.FC<TypingTutorProps> = ({
    allLayers,
    onLayerChange,
    onHighlightKey,
}) => {
    const [category, setCategory] = useState<ExerciseCategory>('letters');

    // Exercise Mode State
    const [targetText, setTargetText] = useState(EXERCISE_TEXTS.letters[0]);
    const [cursor, setCursor] = useState(0);
    const [mistakes, setMistakes] = useState(0);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [wpm, setWpm] = useState(0);

    // Free Mode State
    const [freeText, setFreeText] = useState('');
    const freeTextareaRef = useRef<HTMLTextAreaElement>(null);

    // Find which layer + key produces the next expected character (only for guided exercises)
    const nextCharInfo = useMemo((): CharLayerMapping | null => {
        if (category === 'free') return null;
        if (cursor >= targetText.length) return null;
        const char = targetText[cursor];
        // Try exact match first, then case-insensitive
        return charLayerMap.get(char) ?? charLayerMap.get(char.toLowerCase()) ?? null;
    }, [category, cursor, targetText]);

    // Highlight the key for the next expected character
    useEffect(() => {
        if (nextCharInfo) {
            onHighlightKey(nextCharInfo.keyId);
            onLayerChange(nextCharInfo.layerIndex);
        } else {
            onHighlightKey(null);
        }
    }, [nextCharInfo, onHighlightKey, onLayerChange]);

    // ─── Get the layer-switching thumb key for a given layer ──────────────
    const getLayerActivationInfo = useCallback((layerIndex: number): string | null => {
        if (layerIndex === 0) return null; // Base layer needs no activation
        // Search base layer for LT keys that activate the target layer
        const baseLayer = allLayers[0];
        for (const [keyId, bindingEntry] of Object.entries(baseLayer.bindings)) {
            const binding = bindingEntry as import('../types').KeyBinding;
            if (binding.holdAction?.type === 'layer' && binding.holdAction.layer === layerIndex) {
                const resolvedBase = resolveBinding(allLayers, 0, keyId);
                return `Hold ${binding.subLabel || `L${layerIndex}`} (${resolvedBase.label || binding.label})`;
            }
        }
        return `Switch to Layer ${layerIndex}`;
    }, [allLayers]);

    // Pick new text from current category
    const pickNewText = useCallback(() => {
        if (category === 'free') return;
        const texts = EXERCISE_TEXTS[category as Exclude<ExerciseCategory, 'free'>];
        setTargetText((prev: string) => {
            const options = texts.filter((t: string) => t !== prev);
            return options.length > 0
                ? options[Math.floor(Math.random() * options.length)]
                : texts[0];
        });
    }, [category]);

    // Reset stats
    const reset = useCallback(() => {
        if (category === 'free') {
            setFreeText('');
        } else {
            setCursor(0);
            setMistakes(0);
            setStartTime(null);
            setWpm(0);
            pickNewText();
        }
    }, [category, pickNewText]);

    // Reset when category changes
    useEffect(() => {
        if (category === 'free') {
            onHighlightKey(null);
            setFreeText('');
            // Focus the textarea after render
            setTimeout(() => freeTextareaRef.current?.focus(), 50);
        } else {
            setCursor(0);
            setMistakes(0);
            setStartTime(null);
            setWpm(0);
            setTargetText(EXERCISE_TEXTS[category as Exclude<ExerciseCategory, 'free'>][0]);
        }
    }, [category, onHighlightKey]);

    // Calculate WPM
    useEffect(() => {
        if (category === 'free') return;
        if (startTime && cursor > 0) {
            const interval = setInterval(() => {
                const minutes = (Date.now() - startTime) / 60000;
                if (minutes > 0) setWpm(Math.round((cursor / 5) / minutes));
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [category, startTime, cursor]);

    // Handle typing input for GUIDED EXERCISES
    useEffect(() => {
        if (category === 'free') return;

        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore modifiers and control keys
            if (['Shift', 'Alt', 'Control', 'Meta', 'CapsLock'].includes(e.key)) return;

            // Prevent Tab from changing focus during exercises
            if (e.key === 'Tab') e.preventDefault();

            // Start timer on first key
            if (cursor === 0 && !startTime) {
                setStartTime(Date.now());
            }

            const expectedChar = targetText[cursor];
            if (!expectedChar) return;

            // Use event.key for character matching
            let typedChar = e.key;
            if (typedChar === 'Enter') typedChar = '\n';

            // Check match
            const isMatch =
                typedChar === expectedChar ||
                typedChar.toLowerCase() === expectedChar.toLowerCase();

            if (isMatch) {
                setCursor((prev: number) => prev + 1);
            } else {
                setMistakes((prev: number) => prev + 1);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [category, cursor, targetText, startTime]);

    // Update free text when typing in textarea
    const handleFreeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setFreeText(e.target.value);
    };

    const accuracy = cursor > 0
        ? Math.round((cursor / (cursor + mistakes)) * 100)
        : 100;

    const isComplete = category !== 'free' && cursor >= targetText.length;

    return (
        <div className="typing-tutor">
            {/* Exercise Category Selector */}
            <div className="category-selector">
                {(Object.keys(CATEGORY_LABELS) as ExerciseCategory[]).map(cat => (
                    <button
                        key={cat}
                        className={`category-btn ${cat === category ? 'active' : ''}`}
                        onClick={() => setCategory(cat)}
                    >
                        {CATEGORY_LABELS[cat]}
                    </button>
                ))}
            </div>

            <div className="tutor-header">
                {category !== 'free' && (
                    <div className="stats">
                        <div className="stat-item">
                            <span className="stat-label">WPM</span>
                            <span className="stat-value">{wpm}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Errors</span>
                            <span className="stat-value" style={{ color: mistakes > 0 ? '#ef4444' : 'inherit' }}>
                                {mistakes}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Accuracy</span>
                            <span className="stat-value">{accuracy}%</span>
                        </div>
                    </div>
                )}
                {category === 'free' && (
                    <div className="stats">
                        <div className="stat-item">
                            <span className="stat-label">Characters</span>
                            <span className="stat-value">{freeText.length}</span>
                        </div>
                    </div>
                )}

                <button className="reset-btn" onClick={reset}>
                    {category === 'free' ? 'Clear Text' : 'New Text'}
                </button>
            </div>

            {/* Layer hint (Only for guided) */}
            {category !== 'free' && nextCharInfo && nextCharInfo.layerIndex > 0 && (
                <div className="layer-hint">
                    <span className="layer-hint-badge" data-layer={nextCharInfo.layerIndex}>
                        Layer {nextCharInfo.layerIndex}: {nextCharInfo.layerName}
                    </span>
                    <span className="layer-hint-action">
                        {getLayerActivationInfo(nextCharInfo.layerIndex)}
                    </span>
                </div>
            )}

            <div className="text-display">
                {category === 'free' ? (
                    <textarea
                        ref={freeTextareaRef}
                        className="free-typing-area"
                        value={freeText}
                        onChange={handleFreeChange}
                        placeholder="Type anything here... The virtual keyboard above will visualize your key presses."
                        spellCheck={false}
                    />
                ) : (
                    <>
                        {targetText.split('').map((char, index) => {
                            let className = 'char';
                            if (index < cursor) className += ' correct';
                            else if (index === cursor) className += ' current';

                            // Find which layer this character belongs to
                            const charInfo = charLayerMap.get(char) ?? charLayerMap.get(char.toLowerCase());
                            const layerIdx = charInfo?.layerIndex ?? 0;

                            return (
                                <span
                                    key={index}
                                    className={className}
                                    data-layer={layerIdx}
                                    title={charInfo ? `Layer ${layerIdx}: ${charInfo.layerName}` : undefined}
                                >
                                    {char === ' ' ? '\u00A0' : char}
                                </span>
                            );
                        })}
                        {isComplete && (
                            <span className="complete-message"> ✓ Complete!</span>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
