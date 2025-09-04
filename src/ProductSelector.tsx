import React, { useState, useMemo, useCallback } from 'react';
import { useRecordsAll, useFields, useActiveViewId } from '@apitable/widget-sdk';

interface ProductSelectorProps {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  onSelect: (productIds: string[]) => void;
  maxSelection?: number;
  selectedFieldId?: string | null;
}

// ProductSelector 组件 - 产品选择弹窗
export const ProductSelector: React.FC<ProductSelectorProps> = ({
  visible,
  onVisibleChange,
  onSelect,
  maxSelection = 100,
  selectedFieldId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const records = useRecordsAll();
  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);

  // 获取产品显示名称
  const getProductDisplayName = useCallback((record: any) => {
    if (selectedFieldId) {
      const field = fields.find(f => f.id === selectedFieldId);
      if (field) {
        return record.getCellValueString(selectedFieldId) || '未命名产品';
      }
    }
    return record.title || '未命名产品';
  }, [selectedFieldId, fields]);

  // 过滤产品数据
  const filteredProducts = useMemo(() => {
    return records.filter(record => {
      if (!searchTerm) return true;
      const displayName = getProductDisplayName(record).toLowerCase();
      return displayName.includes(searchTerm.toLowerCase())
    });
  }, [records, searchTerm, getProductDisplayName]);

  const handleProductToggle = useCallback((productId: string) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else if (newSet.size < maxSelection) {
        newSet.add(productId);
      }
      return newSet;
    });
  }, [maxSelection]);

  const handleConfirm = useCallback(() => {
    onSelect(Array.from(selectedProducts));
    onVisibleChange(false);
    setSelectedProducts(new Set());
    setSearchTerm('');
  }, [selectedProducts, onSelect, onVisibleChange]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '90%',
        maxWidth: '600px',
        maxHeight: '420px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* 头部 */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, color: '#333', fontSize: '16px' }}>选择产品进行对比</h2>
          <button
            onClick={() => onVisibleChange(false)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>

        {/* 搜索框 */}
        <div style={{ padding: '16px' }}>
          <input
            type="text"
            placeholder={`搜索${selectedFieldId ? fields.find(f => f.id === selectedFieldId)?.name || '产品' : '产品名称'}`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '2px solid #e0e0e0',
              borderRadius: '6px',
              fontSize: '14px'
            }}
          />
        </div>

        {/* 产品网格 */}
        <div style={{
          flex: 1,
          padding: '0 16px 16px',
          overflowY: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: '#c1c1c1 transparent'
        }}>
          {filteredProducts.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 16px',
              color: '#666',
              background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
              borderRadius: '8px',
              margin: '16px 0'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: 'bold',
                marginBottom: '4px',
                color: '#495057'
              }}>
                {searchTerm ? '未找到匹配的产品' : '暂无产品数据'}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6c757d'
              }}>
                {searchTerm ? '请尝试其他搜索关键词' : '请先添加产品数据'}
              </div>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '12px'
            }}>
              {filteredProducts.map(record => {
                const productId = record.id;
                const isSelected = selectedProducts.has(productId);

                return (
                  <div
                    key={productId}
                    onClick={() => handleProductToggle(productId)}
                    style={{
                      border: `2px solid ${isSelected ? '#007bff' : '#e0e0e0'}`,
                      borderRadius: '8px',
                      padding: '12px',
                      cursor: 'pointer',
                      background: isSelected ? 'linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 100%)' : 'white',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                      marginTop: '5px',
                      boxShadow: isSelected
                        ? '0 4px 15px rgba(0,123,255,0.2), 0 2px 8px rgba(0,123,255,0.1)'
                        : '0 1px 4px rgba(0,0,0,0.08)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >

                    <h3 style={{
                      margin: '0 0 4px 0',
                      fontSize: '14px',
                      color: '#333',
                      fontWeight: 'bold'
                    }}>
                      {getProductDisplayName(record)}
                    </h3>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ color: '#666', fontSize: '12px' }}>
            已选择 {selectedProducts.size} / {maxSelection} 个产品
          </div>
          <div>
            <button
              onClick={() => onVisibleChange(false)}
              style={{
                padding: '6px 12px',
                background: 'white',
                color: '#666',
                border: '1px solid #ddd',
                borderRadius: '4px',
                marginRight: '8px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              取消
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedProducts.size === 0}
              style={{
                padding: '6px 12px',
                background: selectedProducts.size === 0 ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: selectedProducts.size === 0 ? 'not-allowed' : 'pointer',
                fontSize: '12px'
              }}
            >
              确认 ({selectedProducts.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
