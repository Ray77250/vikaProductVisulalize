import React from 'react';
import { useFields, useActiveViewId } from '@apitable/widget-sdk';

interface FieldSelectorProps {
  selectedFieldId: string | null;
  onFieldChange: (fieldId: string | null) => void;
}

export const FieldSelector: React.FC<FieldSelectorProps> = ({
  selectedFieldId,
  onFieldChange
}) => {
  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}>
      <label style={{
        fontSize: '12px',
        color: '#666',
        fontWeight: '500'
      }}>
        产品字段：
      </label>
      <select
        value={selectedFieldId || ''}
        onChange={(e) => onFieldChange(e.target.value || null)}
        style={{
          padding: '4px 8px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontSize: '12px',
          background: 'white',
          cursor: 'pointer',
          minWidth: '120px'
        }}
      >
        <option value="">默认 (标题)</option>
        {fields.map(field => (
          <option key={field.id} value={field.id}>
            {field.name}
          </option>
        ))}
      </select>
    </div>
  );
};
