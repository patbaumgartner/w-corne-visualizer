import { useState, useCallback } from 'react';
import './App.css';
import { Keyboard } from './components/Keyboard';
import { useKeyboardState } from './hooks/useKeyboardState';
import { TypingTutor } from './components/TypingTutor';

function App() {
  const {
    activeKeys,
    currentLayer,
    currentLayerIndex,
    setLayerIndex,
    allLayers,
    layout,
  } = useKeyboardState();

  const [highlightKeyId, setHighlightKeyId] = useState<string | null>(null);

  const handleHighlightKey = useCallback((keyId: string | null) => {
    setHighlightKeyId(keyId);
  }, []);

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title">W-Corne Visualizer</h1>
        <p className="subtitle">
          {layout.layers.length}-layer layout visualizer &middot; {layout.description}
        </p>
      </header>

      <main className="keyboard-container">
        <Keyboard
          activeKeys={activeKeys}
          currentLayer={currentLayer}
          currentLayerIndex={currentLayerIndex}
          allLayers={allLayers}
          onLayerChange={setLayerIndex}
          highlightKeyId={highlightKeyId}
        />
      </main>

      <section className="practice-area">
        <TypingTutor
          currentLayer={currentLayer}
          allLayers={allLayers}
          currentLayerIndex={currentLayerIndex}
          onLayerChange={setLayerIndex}
          onHighlightKey={handleHighlightKey}
        />
      </section>

      <div className="instructions">
        <p style={{ color: '#64748b', fontSize: '0.9em', marginTop: '2rem' }}>
          Click layer tabs to browse all {allLayers.length} layers. Start typing in the practice area to see key highlights.
        </p>
      </div>
    </div>
  );
}

export default App;
