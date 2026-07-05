import { Button, Paper, Stack, Text } from '@mantine/core';

const COMMON_FIELDS = [
  { key: 'type', label: 'Shape type', type: 'readonly' },
  { key: 'x', label: 'X', type: 'number', min: 0, step: 1 },
  { key: 'y', label: 'Y', type: 'number', min: 0, step: 1 },
  { key: 'width', label: 'Width', type: 'number', min: 20, step: 1 },
  { key: 'height', label: 'Height', type: 'number', min: 20, step: 1 },
  { key: 'rotation', label: 'Rotation (°)', type: 'number', min: -360, max: 360, step: 1 },
  { key: 'opacity', label: 'Opacity', type: 'percent' },
];

const TYPE_FIELDS = {
  rectangle: [
    { key: 'fillColor', label: 'Fill color', type: 'color' },
  ],
  circle: [
    { key: 'fillColor', label: 'Fill color', type: 'color' },
  ],
  diamond: [
    { key: 'fillColor', label: 'Fill color', type: 'color' },
  ],
  arrow: [],
  text: [
    { key: 'fillColor', label: 'Background color', type: 'color' },
    { key: 'textColor', label: 'Text color', type: 'color' },
    { key: 'text', label: 'Text', type: 'textarea' },
  ],
  image: [
    { key: 'text', label: 'Alt text', type: 'text' },
    { key: 'imageSrc', label: 'Image file', type: 'file' },
  ],
};

const CANVAS_FIELDS = [
  { key: 'backgroundColor', label: 'Canvas color', type: 'color' },
  { key: 'opacity', label: 'Canvas opacity', type: 'percent' },
];

/**
 * Clamps a value between a minimum and maximum.
 *
 * @param {number} value - The value to clamp.
 * @param {number} min - The minimum value.
 * @param {number} max - The maximum value.
 * @returns {number} The clamped value.
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Formats a value based on its field type.
 *
 * @param {Object} field - The field definition.
 * @param {any} value - The value to format.
 * @returns {string} The formatted value.
 */
function formatValue(field, value) {
  if (field.type === 'percent') {
    return `${value ?? 0}%`;
  }
  if (field.type === 'readonly') {
    return value ?? '';
  }

  return value ?? '';
}

/**
 * Builds the list of fields to display based on the selected item.
 *
 * @param {Object} selectedItem - The currently selected item.
 * @returns {Array} The list of fields.
 */
function buildFields(selectedItem) {
  if (!selectedItem) {
    return CANVAS_FIELDS;
  }

  const commonFields = COMMON_FIELDS;
  const typeFields = TYPE_FIELDS[selectedItem.type] ?? [];
  return commonFields.concat(typeFields);
}

/**
 * Renders the property panel for the workspace.
 *
 * @param {Object} props - The component props.
 * @returns {JSX.Element} The property panel view.
 */
export default function PropertyPanel({ selectedItem, canvasProperties, onChangeProperty, onResetToDefault, onUpdateImageFile }) {
  const fields = buildFields(selectedItem);
  const target = selectedItem || canvasProperties;
  const title = selectedItem ? `${selectedItem.type.charAt(0).toUpperCase() + selectedItem.type.slice(1)} properties` : 'Canvas properties';

  /**
   * Handles the change of a field value.
   *
   * @param {Object} field - The field definition.
   * @param {any} rawValue - The raw value from the input.
   */
  const handleFieldChange = (field, rawValue) => {
    if (!selectedItem) {
      if (field.key === 'opacity') {
        onChangeProperty(field.key, clamp(Number(rawValue), 0, 100));
      } else {
        onChangeProperty(field.key, rawValue);
      }
      return;
    }

    if (field.type === 'number') {
      const numericValue = Number(rawValue);
      onChangeProperty(field.key, Number.isNaN(numericValue) ? 0 : numericValue);
      return;
    }

    if (field.type === 'percent') {
      onChangeProperty(field.key, clamp(Number(rawValue), 0, 100));
      return;
    }

    onChangeProperty(field.key, rawValue);
  };

  return (
    <Paper withBorder p="md" className="workspace-properties-panel">
      <Stack gap="sm">
        <Text fw={600}>{title}</Text>
        <Text size="sm" c="dimmed">
          {selectedItem
            ? 'Update the selected shape properties using the controls below.'
            : 'Edit the canvas properties when no element is selected.'}
        </Text>
        {selectedItem && (
          <Button variant="light" size="xs" onClick={onResetToDefault}>
            Reset to default
          </Button>
        )}
        {fields.map((field) => (
          <div className="workspace-properties-field" key={field.key}>
            <label htmlFor={`property-${field.key}`}>{field.label}</label>
            {field.type === 'readonly' && (
              <input
                id={`property-${field.key}`}
                type="text"
                value={formatValue(field, target[field.key])}
                disabled
              />
            )}
            {field.type === 'text' && (
              <input
                id={`property-${field.key}`}
                type="text"
                value={target[field.key] ?? ''}
                onChange={(event) => handleFieldChange(field, event.target.value)}
              />
            )}
            {field.type === 'textarea' && (
              <textarea
                id={`property-${field.key}`}
                rows={4}
                value={target[field.key] ?? ''}
                onChange={(event) => handleFieldChange(field, event.target.value)}
              />
            )}
            {field.type === 'number' && (
              <input
                id={`property-${field.key}`}
                type="number"
                min={field.min}
                max={field.max}
                step={field.step}
                value={target[field.key] ?? 0}
                onChange={(event) => handleFieldChange(field, event.target.value)}
              />
            )}
            {field.type === 'percent' && (
              <div className="workspace-properties-field-row">
                <input
                  id={`property-${field.key}`}
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={target[field.key] ?? 0}
                  onChange={(event) => handleFieldChange(field, event.target.value)}
                />
                <span className="workspace-properties-percent-value">{formatValue(field, target[field.key])}</span>
              </div>
            )}
            {field.type === 'color' && (
              <div className="workspace-color-picker">
                <input
                  id={`property-${field.key}`}
                  type="color"
                  value={target[field.key] ?? '#000000'}
                  onChange={(event) => handleFieldChange(field, event.target.value)}
                />
                <div className="workspace-color-picker-swatch" style={{ backgroundColor: target[field.key] ?? '#000000' }} />
              </div>
            )}
            {field.type === 'file' && (
              <input
                id={`property-${field.key}`}
                type="file"
                accept="image/*"
                onChange={(event) => onUpdateImageFile(event)}
              />
            )}
          </div>
        ))}
      </Stack>
    </Paper>
  );
}
