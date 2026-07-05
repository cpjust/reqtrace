import { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '../../components/AuthenticatedLayout';
import PropertyPanel from '../../components/PropertyPanel';

const SHAPE_OPTIONS = [
  { label: 'Rectangle', type: 'rectangle' },
  { label: 'Circle', type: 'circle' },
  { label: 'Diamond', type: 'diamond' },
  { label: 'Arrow', type: 'arrow' },
  { label: 'Text', type: 'text' },
];

/**
 * Generates a unique ID for each item.
 *
 * @returns {string} A unique ID.
 */
function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Returns the default dimensions for a given shape type.
 *
 * @param {string} type - The type of the shape.
 * @returns {Object} The default width and height for the shape.
 */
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
 * Returns the default properties for a given shape type.
 *
 * @param {string} type - The type of the shape.
 * @returns {Object} The default properties for the shape.
 */
function getDefaultShapeProperties(type) {
  const defaults = getDefaultItem(type);
  return {
    width: defaults.width,
    height: defaults.height,
    color: '#2563eb',
    fillColor: type === 'text' ? '#eff6ff' : type === 'image' ? '#ffffff' : '#dbeafe',
    textColor: type === 'text' ? '#111827' : '#111827',
    opacity: 100,
    rotation: 0,
    text: defaults.text ?? 'New item',
    imageSrc: type === 'image' ? null : null,
  };
}

/**
 * Calculates the offsets for the diamond shape's resize handles based on its dimensions.
 *
 * @param {number} width - The width of the diamond shape.
 * @param {number} height - The height of the diamond shape.
 * @returns {Object} The vertical and horizontal offsets for the resize handles.
 */
function getDiamondHandleOffsets(width, height) {
  // The diamond shape's resize handles are positioned at the midpoints of its edges, which are offset from the center by half the width and height.
  // To ensure that the handles are correctly positioned, we calculate the diagonal offset based on the width and height of the diamond.
  // The vertical and horizontal offsets are then derived from this diagonal offset, ensuring that they do not exceed half the respective dimensions of the diamond.
  const diagonalOffset = (width + height) / (2 * Math.sqrt(2));
  return {
    verticalOffset: Math.max(0, diagonalOffset - height / 2),
    horizontalOffset: Math.max(0, diagonalOffset - width / 2),
  };
}

/**
 * Converts a hexadecimal color to RGBA.
 *
 * @param {string} hex - The hexadecimal color.
 * @param {number} opacity - The opacity value.
 * @returns {string} The RGBA color.
 */
function hexToRgba(hex, opacity = 1) {
  const normalized = hex.replace('#', '');
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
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
  const [editingId, setEditingId] = useState(null);
  const [dragState, setDragState] = useState(null);
  const [resizeState, setResizeState] = useState(null);
  const [canvasProperties, setCanvasProperties] = useState({ backgroundColor: '#ffffff', opacity: 100 });

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;

  /**
   * Updates a property of the selected item.
   *
   * @param {string} key - The property key to update.
   * @param {any} value - The new value for the property.
   */
  const updateSelectedItemProperty = (key, value) => {
    if (!selectedId) {
      return;
    }

    setItems((prev) => prev.map((item) => (item.id === selectedId ? { ...item, [key]: value } : item)));
  };

  /**
   * Resets the selected item to its default properties while preserving its current position.
   */
  const resetSelectedItemToDefaults = () => {
    if (!selectedId) {
      return;
    }

    setItems((prev) => prev.map((item) => {
      if (item.id !== selectedId) {
        return item;
      }

      const defaults = getDefaultShapeProperties(item.type);
      const preservedImageSrc = item.type === 'image' ? item.imageSrc : undefined;

      return {
        ...item,
        ...defaults,
        x: item.x,
        y: item.y,
        ...(preservedImageSrc ? { imageSrc: preservedImageSrc } : {}),
      };
    }));
  };

  /**
   * Updates a property of the canvas.
   *
   * @param {string} key - The property key to update.
   * @param {any} value - The new value for the property.
   */
  const updateCanvasProperty = (key, value) => {
    setCanvasProperties((prev) => ({ ...prev, [key]: value }));
  };

  /**
   * Handles the update of the image file for the selected item.
   *
   * @param {Object} event - The file input change event.
   */
  const handleUpdateImageFile = (event) => {
    const file = event.target.files?.[0];
    if (!file || !selectedItem) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateSelectedItemProperty('imageSrc', reader.result);
      updateSelectedItemProperty('text', file.name);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  /**
   * Adds a new item to the workspace.
   *
   * @param {string} type - The type of the item to add.
   */
  const addItem = (type) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    const defaults = getDefaultItem(type);
    const nextItem = {
      id: createId(),
      type,
      x: Math.max(24, Math.round((bounds?.width ?? 640) / 2 - defaults.width / 2)),
      y: Math.max(24, Math.round((bounds?.height ?? 420) / 2 - defaults.height / 2)),
      ...getDefaultShapeProperties(type),
      text: defaults.text ?? 'New item',
      textColor: type === 'text' ? '#111827' : undefined,
    };

    setItems((prev) => [...prev, nextItem]);
    setSelectedId(nextItem.id);
  };

  /**
   * Handles the addition of an image item to the workspace.
   *
   * @param {Object} event - The file input change event.
   */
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
        fillColor: '#ffffff',
        textColor: '#111827',
        opacity: 100,
        rotation: 0,
        text: file.name,
        imageSrc: reader.result,
      };

      setItems((prev) => [...prev, nextItem]);
      setSelectedId(nextItem.id);
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  /**
   * Clears the current selection.
   */
  const clearSelection = () => {
    setSelectedId(null);
    setEditingId(null);
  };

  /**
   * Deletes the currently selected item.
   */
  const deleteSelectedItem = () => {
    if (!selectedId) {
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== selectedId));
    clearSelection();
  };

  useEffect(() => {
    /**
     * Handles the keydown event for deleting the selected item.
     *
     * @param {Object} event - The keydown event.
     */
    const handleKeyDown = (event) => {
      if (editingId) {
        return;
      }

      // Check if the event target is a text input or textarea to avoid deleting items while typing.
      const target = event.target;
      const isTypingContext = target instanceof HTMLInputElement
        || target instanceof HTMLTextAreaElement
        || target instanceof HTMLSelectElement
        || target?.isContentEditable;

      if (isTypingContext) {
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelectedItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [editingId, selectedId]);

  useEffect(() => {
    if (!dragState && !resizeState) {
      return undefined;
    }

    /**
     * Handles the movement of the pointer (mouse or touch) while dragging or resizing an item.
     *
     * @param {Object} event - The pointer move event.
     */
    const handlePointerMove = (event) => {
      const canvasBounds = canvasRef.current?.getBoundingClientRect();
      if (!canvasBounds) {
        return;
      }

      if (dragState) {
        // Calculate the new position of the dragged item, ensuring it stays within the canvas bounds.
        const nextX = Math.min(Math.max(event.clientX - canvasBounds.left - dragState.offsetX, 8), canvasBounds.width - 120);
        const nextY = Math.min(Math.max(event.clientY - canvasBounds.top - dragState.offsetY, 8), canvasBounds.height - 80);

        setItems((prev) => prev.map((item) => (item.id === dragState.id ? { ...item, x: nextX, y: nextY } : item)));
      }

      if (resizeState) {
        // Calculate the new dimensions and position of the resized item based on the pointer movement and the resize handle being used.
        const deltaX = event.clientX - canvasBounds.left - resizeState.startPointX;
        const deltaY = event.clientY - canvasBounds.top - resizeState.startPointY;
        const startWidth = resizeState.startWidth;
        const startHeight = resizeState.startHeight;
        const startX = resizeState.startX;
        const startY = resizeState.startY;

        let nextWidth = startWidth;
        let nextHeight = startHeight;
        let nextX = startX;
        let nextY = startY;

        // Adjust the width and height based on the direction of the resize handle and the pointer movement, ensuring minimum dimensions are respected.
        if (resizeState.axis === 'horizontal') {
          // 'e' for east (right), 'w' for west (left)
          if (resizeState.corner.includes('e')) {
            nextWidth = Math.max(80, startWidth + deltaX);
          } else if (resizeState.corner.includes('w')) {
            nextWidth = Math.max(80, startWidth - deltaX);
            nextX = startX + (startWidth - nextWidth);
          }
        } else if (resizeState.axis === 'vertical') {
          // 's' for south (bottom), 'n' for north (top)
          if (resizeState.corner.includes('s')) {
            nextHeight = Math.max(60, startHeight + deltaY);
          } else if (resizeState.corner.includes('n')) {
            nextHeight = Math.max(60, startHeight - deltaY);
            nextY = startY + (startHeight - nextHeight);
          }
        } else {
          // Handle both horizontal and vertical resizing for corner handles (e.g., 'nw', 'ne', 'sw', 'se').
          // 'e' for east (right), 'w' for west (left)
          if (resizeState.corner.includes('e')) {
            nextWidth = Math.max(80, startWidth + deltaX);
          } else if (resizeState.corner.includes('w')) {
            nextWidth = Math.max(80, startWidth - deltaX);
            nextX = startX + (startWidth - nextWidth);
          }

          // 's' for south (bottom), 'n' for north (top)
          if (resizeState.corner.includes('s')) {
            nextHeight = Math.max(60, startHeight + deltaY);
          } else if (resizeState.corner.includes('n')) {
            nextHeight = Math.max(60, startHeight - deltaY);
            nextY = startY + (startHeight - nextHeight);
          }
        }

        setItems((prev) => prev.map((item) => (item.id === resizeState.id ? { ...item, x: nextX, y: nextY, width: nextWidth, height: nextHeight } : item)));
      }
    };

    /**
     * Handles the release of the pointer (mouse or touch) after dragging or resizing an item.
     */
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

  /**
   * Content for the right panel, which renders properties for either the selected shape or the canvas.
   */
  const rightPanelContent = (
    <PropertyPanel
      selectedItem={selectedItem}
      canvasProperties={canvasProperties}
      onChangeProperty={(key, value) => {
        if (selectedItem) {
          updateSelectedItemProperty(key, value);
        } else {
          updateCanvasProperty(key, value);
        }
      }}
      onResetToDefault={resetSelectedItemToDefaults}
      onUpdateImageFile={handleUpdateImageFile}
    />
  );

  /**
   * Content for the left panel, which includes shape options and an image upload button.
   */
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
    <AuthenticatedLayout
      leftPanelTitle="Shapes"
      leftPanelContent={leftPanelContent}
      rightPanelTitle="Properties"
      rightPanelContent={rightPanelContent}
      mainClassName="workspace-page-main"
    >
      {({ showGuidelines }) => (
        <div className="workspace-canvas-shell">
          <div
            className="workspace-canvas"
            ref={canvasRef}
            data-testid="workspace-canvas"
            onPointerDown={clearSelection}
            style={{
              backgroundColor: canvasProperties.backgroundColor,
              opacity: canvasProperties.opacity / 100,
            }}
          >
            {showGuidelines ? <div className="workspace-canvas-grid" data-testid="workspace-guidelines" /> : null}
            {items.map((item) => {
              const isSelected = item.id === selectedId;
              const commonStyle = {
                left: `${item.x}px`,
                top: `${item.y}px`,
                width: `${item.width}px`,
                height: `${item.height}px`,
                opacity: item.opacity / 100,
                transform: item.rotation ? `rotate(${-item.rotation}deg)` : undefined,
              };
              const diamondOffsets = item.type === 'diamond' ? getDiamondHandleOffsets(item.width, item.height) : null;
              const itemStyle = diamondOffsets
                ? {
                    ...commonStyle,
                    ['--diamond-vertical-offset']: `${diamondOffsets.verticalOffset}px`,
                    ['--diamond-horizontal-offset']: `${diamondOffsets.horizontalOffset}px`,
                  }
                : commonStyle;

              return (
                <div
                  key={item.id}
                  className={`workspace-canvas-item ${isSelected ? 'selected' : ''} ${item.type}`}
                  style={itemStyle}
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
                  onDoubleClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (item.type === 'text') {
                      setEditingId(item.id);
                    }
                  }}
                >
                  {item.type === 'rectangle' && <div className="workspace-canvas-shape rectangle" style={{ borderColor: item.color, backgroundColor: item.fillColor, opacity: item.opacity / 100 }} />}
                  {item.type === 'circle' && <div className="workspace-canvas-shape circle" style={{ borderColor: item.color, backgroundColor: item.fillColor, opacity: item.opacity / 100 }} />}
                  {item.type === 'diamond' && <div className="workspace-canvas-shape diamond" style={{ borderColor: item.color, backgroundColor: item.fillColor, opacity: item.opacity / 100 }} />}
                  {item.type === 'arrow' && (
                    <svg viewBox={`0 0 ${item.width} ${item.height}`} className="workspace-canvas-arrow" aria-hidden="true">
                      <line x1="0" y1={item.height / 2} x2={Math.max(10, item.width - 10)} y2={item.height / 2} stroke={item.color} strokeWidth="4" markerEnd="url(#arrowhead)" />
                      <defs>
                        <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                          <path d="M0,0 L8,4 L0,8 z" fill={item.color} />
                        </marker>
                      </defs>
                    </svg>
                  )}
                  {item.type === 'text' && (editingId === item.id ? (
                    <textarea
                      className="workspace-canvas-text-editor"
                      aria-label="Text content"
                      value={item.text}
                      onChange={(event) => {
                        setItems((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, text: event.target.value } : entry)));
                      }}
                      onBlur={() => setEditingId(null)}
                      autoFocus
                    />
                  ) : (
                    <div className="workspace-canvas-text" style={{ backgroundColor: item.fillColor, color: item.textColor ?? '#111827', opacity: item.opacity / 100 }}>
                      {item.text}
                    </div>
                  ))}
                  {item.type === 'image' && (
                    item.imageSrc ? <img src={item.imageSrc} alt={item.text} className="workspace-canvas-image" /> : <div className="workspace-canvas-placeholder">Image</div>
                  )}
                  {isSelected && (
                    <>
                      <div className="workspace-canvas-outline" />
                      <div
                        className="workspace-canvas-resize-handle resize-n"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'n',
                            axis: 'vertical',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-s"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 's',
                            axis: 'vertical',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-w"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'w',
                            axis: 'horizontal',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-e"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'e',
                            axis: 'horizontal',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-nw"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'nw',
                            axis: 'both',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-ne"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'ne',
                            axis: 'both',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-sw"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'sw',
                            axis: 'both',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                      <div
                        className="workspace-canvas-resize-handle resize-se"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const canvasBounds = canvasRef.current?.getBoundingClientRect();
                          if (!canvasBounds) {
                            return;
                          }
                          setResizeState({
                            id: item.id,
                            corner: 'se',
                            axis: 'both',
                            startPointX: event.clientX - canvasBounds.left,
                            startPointY: event.clientY - canvasBounds.top,
                            startX: item.x,
                            startY: item.y,
                            startWidth: item.width,
                            startHeight: item.height,
                          });
                        }}
                      />
                    </>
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
