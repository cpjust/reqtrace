import { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '../../components/AuthenticatedLayout';

const SHAPE_OPTIONS = [
  { label: 'Rectangle', type: 'rectangle' },
  { label: 'Circle', type: 'circle' },
  { label: 'Diamond', type: 'diamond' },
  { label: 'Arrow', type: 'arrow' },
  { label: 'Text', type: 'text' },
];

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getDefaultItem(type) {
  switch (type) {
    case 'circle':
      return { width: 120, height: 120 };
    case 'diamond':
      return { width: 140, height: 140 };
    case 'arrow':
      return { width: 180, height: 70 };
    case 'text':
      return { width: 160, height: 66, text: 'Text block' };
    case 'image':
      return { width: 180, height: 120 };
    case 'rectangle':
    default:
      return { width: 160, height: 96 };
  }
}

/**
 * Renders the workspace dashboard page for authenticated users.
 *
 * @returns {JSX.Element} The workspace page view.
 */
export default function WorkspacePage() {
  const canvasRef = useRef(null);
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [dragState, setDragState] = useState(null);
  const [resizeState, setResizeState] = useState(null);

  const addItem = (type) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    const defaults = getDefaultItem(type);
    const nextItem = {
      id: createId(),
      type,
      x: Math.max(24, Math.round((bounds?.width ?? 640) / 2 - defaults.width / 2)),
      y: Math.max(24, Math.round((bounds?.height ?? 420) / 2 - defaults.height / 2)),
      width: defaults.width,
      height: defaults.height,
      color: '#2563eb',
      text: defaults.text ?? 'New item',
      imageSrc: null,
    };

    setItems((prev) => [...prev, nextItem]);
    setSelectedId(nextItem.id);
  };

  const handleImageAdd = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const nextItem = {
        id: createId(),
        type: 'image',
        x: 64,
        y: 64,
        width: 220,
        height: 140,
        color: '#1d4ed8',
        text: file.name,
        imageSrc: reader.result,
      };

      setItems((prev) => [...prev, nextItem]);
      setSelectedId(nextItem.id);
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const deleteSelectedItem = () => {
    if (!selectedId) {
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== selectedId));
    setSelectedId(null);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelectedItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedId]);

  useEffect(() => {
    if (!dragState && !resizeState) {
      return undefined;
    }

    const handlePointerMove = (event) => {
      const canvasBounds = canvasRef.current?.getBoundingClientRect();
      if (!canvasBounds) {
        return;
      }

      if (dragState) {
        const nextX = Math.min(Math.max(event.clientX - canvasBounds.left - dragState.offsetX, 8), canvasBounds.width - 120);
        const nextY = Math.min(Math.max(event.clientY - canvasBounds.top - dragState.offsetY, 8), canvasBounds.height - 80);

        setItems((prev) => prev.map((item) => (item.id === dragState.id ? { ...item, x: nextX, y: nextY } : item)));
      }

      if (resizeState) {
        const nextWidth = Math.max(80, event.clientX - canvasBounds.left - resizeState.startX);
        const nextHeight = Math.max(60, event.clientY - canvasBounds.top - resizeState.startY);

        setItems((prev) => prev.map((item) => (item.id === resizeState.id ? { ...item, width: nextWidth, height: nextHeight } : item)));
      }
    };

    const handlePointerUp = () => {
      setDragState(null);
      setResizeState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, resizeState]);

  const leftPanelContent = (
    <div className="workspace-shape-palette">
      <p className="workspace-shape-help">Add elements and arrange them on the canvas.</p>
      {SHAPE_OPTIONS.map((option) => (
        <button key={option.type} type="button" className="workspace-shape-button" onClick={() => addItem(option.type)}>
          {option.label}
        </button>
      ))}
      <label className="workspace-shape-button workspace-shape-button-upload">
        <span>Image</span>
        <input type="file" accept="image/*" onChange={handleImageAdd} />
      </label>
    </div>
  );

  return (
    <AuthenticatedLayout leftPanelTitle="Shapes" leftPanelContent={leftPanelContent} mainClassName="workspace-page-main">
      {({ showGuidelines }) => (
        <div className="workspace-canvas-shell">
          <div className="workspace-canvas" ref={canvasRef} data-testid="workspace-canvas">
            {showGuidelines ? <div className="workspace-canvas-grid" data-testid="workspace-guidelines" /> : null}
            {items.map((item) => {
              const isSelected = item.id === selectedId;
              const commonStyle = {
                left: `${item.x}px`,
                top: `${item.y}px`,
                width: `${item.width}px`,
                height: `${item.height}px`,
                backgroundColor: item.type === 'text' ? 'rgba(255,255,255,0.95)' : '#fff',
              };

              return (
                <div
                  key={item.id}
                  className={`workspace-canvas-item ${isSelected ? 'selected' : ''} ${item.type}`}
                  style={commonStyle}
                  data-testid="workspace-canvas-item"
                  data-selected={isSelected}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setSelectedId(item.id);
                    const canvasBounds = canvasRef.current?.getBoundingClientRect();
                    if (!canvasBounds) {
                      return;
                    }
                    setDragState({
                      id: item.id,
                      offsetX: event.clientX - canvasBounds.left - item.x,
                      offsetY: event.clientY - canvasBounds.top - item.y,
                    });
                  }}
                >
                  {item.type === 'rectangle' && <div className="workspace-canvas-shape rectangle" style={{ borderColor: item.color }} />}
                  {item.type === 'circle' && <div className="workspace-canvas-shape circle" style={{ borderColor: item.color }} />}
                  {item.type === 'diamond' && <div className="workspace-canvas-shape diamond" style={{ borderColor: item.color }} />}
                  {item.type === 'arrow' && (
                    <svg viewBox="0 0 180 70" className="workspace-canvas-arrow" aria-hidden="true">
                      <line x1="10" y1="35" x2="120" y2="35" stroke={item.color} strokeWidth="4" markerEnd="url(#arrowhead)" />
                      <defs>
                        <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                          <path d="M0,0 L8,4 L0,8 z" fill={item.color} />
                        </marker>
                      </defs>
                    </svg>
                  )}
                  {item.type === 'text' && <div className="workspace-canvas-text">{item.text}</div>}
                  {item.type === 'image' && (
                    item.imageSrc ? <img src={item.imageSrc} alt={item.text} className="workspace-canvas-image" /> : <div className="workspace-canvas-placeholder">Image</div>
                  )}
                  {isSelected && (
                    <div
                      className="workspace-canvas-resize-handle"
                      onPointerDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        const canvasBounds = canvasRef.current?.getBoundingClientRect();
                        if (!canvasBounds) {
                          return;
                        }
                        setResizeState({
                          id: item.id,
                          startX: event.clientX - canvasBounds.left - item.width,
                          startY: event.clientY - canvasBounds.top - item.height,
                        });
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
