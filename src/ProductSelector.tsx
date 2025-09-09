import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useRecordsAll, useFields, useDatasheet, useViewIds } from '@apitable/widget-sdk';

interface ProdSelectorProps {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  onSelect: (productIds: string[]) => void;
  preSelectedIds?: string[];
}

// 产品选择弹窗
export const ProductSelector: React.FC<ProdSelectorProps> = ({
  visible,
  onVisibleChange,
  onSelect,
  preSelectedIds = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProds, setSelectedProds] = useState<Set<string>>(new Set());
  const [isSearchHovered, setIsSearchHovered] = useState(false);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const datasheet = useDatasheet();
  const viewsData = useViewIds(datasheet);
  const activeViewId = viewsData[0];
  const records = useRecordsAll();
  const fields = useFields(activeViewId);

  // 当弹窗打开时，初始化已选择的产品
  useEffect(() => {
    if (visible && preSelectedIds.length > 0) {
      setSelectedProds(new Set(preSelectedIds));
    }
  }, [visible, preSelectedIds]);

  // 获取产品显示名称
  const getProdName = useCallback((record: any) => {
    // 使用第二个字段作为标题
    if (fields.length > 1) {
      const secondFieldValue = record.getCellValueString(fields[1].id);
      return secondFieldValue || '未命名产品';
    }
    return record.title || '未命名产品';
  }, [fields]);

  // 过滤产品数据
  const filteredProds = useMemo(() => {
    return records.filter(record => {
      if (!searchTerm) return true;
      const displayName = getProdName(record).toLowerCase();
      return displayName.includes(searchTerm.toLowerCase())
    });
  }, [records, searchTerm, getProdName]);

  const toggleProd = useCallback((productId: string) => {
    setSelectedProds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  }, []);

  const handleConfirm = useCallback(() => {
    onSelect(Array.from(selectedProds));
    onVisibleChange(false);
    setSelectedProds(new Set());
    setSearchTerm('');
  }, [selectedProds, onSelect, onVisibleChange]);

  const handleCancel = useCallback(() => {
    onVisibleChange(false);
    setSelectedProds(new Set());
    setSearchTerm('');
  }, [onVisibleChange]);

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
            onClick={handleCancel}
            style={{
              background: 'rgba(102, 126, 234, 0.1)',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              fontSize: '18px',
              cursor: 'pointer',
              color: '#667eea',
              outline: 'none',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
              e.currentTarget.style.color = '#4f46e5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
              e.currentTarget.style.color = '#667eea';
            }}
          >
            ×
          </button>
        </div>

        {/* 搜索框 */}
        <div style={{ padding: '16px' }}>
          <input
            type="text"
            placeholder={`搜索${fields.length > 1 ? fields[1].name : '产品名称'}`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onMouseEnter={() => setIsSearchHovered(true)}
            onMouseLeave={() => setIsSearchHovered(false)}
            style={{
              width: '100%',
              padding: '8px',
              border: `2px solid ${isSearchHovered ? '#667eea' : '#e0e0e0'}`,
              borderRadius: '6px',
              fontSize: '14px',
              outline: 'none',
              transition: 'border-color 0.2s ease'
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
          {filteredProds.length === 0 ? (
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
              {filteredProds.map(record => {
                const productId = record.id;
                const isSelected = selectedProds.has(productId);
                const isHovered = hoveredProductId === productId;

                return (
                  <div
                    key={productId}
                    onClick={() => toggleProd(productId)}
                    onMouseEnter={() => setHoveredProductId(productId)}
                    onMouseLeave={() => setHoveredProductId(null)}
                    style={{
                      border: (isSelected || isHovered) ? '2px solid #667eea' : '2px solid transparent',
                      borderRadius: '8px',
                      padding: '10px',
                      cursor: 'pointer',
                      background: isSelected ? 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)' : (isHovered ? '#f8f9fa' : 'white'),
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                      marginTop: '5px',
                      boxShadow: isSelected ? '0 4px 12px rgba(102, 126, 234, 0.3), 0 2px 6px rgba(102, 126, 234, 0.2)' : '0 1px 4px rgba(0,0,0,0.08)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >

                    <h3 style={{
                      fontSize: '14px',
                      color: '#333',
                      fontWeight: 'bold'
                    }}>
                      {getProdName(record)}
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
            已选择 {selectedProds.size} 个产品
          </div>
          <div>
            <button
              onClick={handleCancel}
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
              disabled={selectedProds.size === 0}
              style={{
                padding: '6px 12px',
                background: selectedProds.size === 0 ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: selectedProds.size === 0 ? 'not-allowed' : 'pointer',
                fontSize: '12px'
              }}
            >
              确认 ({selectedProds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
