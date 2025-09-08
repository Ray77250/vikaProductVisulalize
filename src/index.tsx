import React, { useState, useCallback } from 'react';
import { initializeWidget } from '@apitable/widget-sdk';
import { Setting } from './setting';
import { ProductSelector } from './ProductSelector';
import { CompareTable } from './ComparisonTable';

// 主组件
export const ProductCompare: React.FC = () => {
  const [selectorShown, setSelectorShown] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showDiff, setShowDiff] = useState(false);
  const [differenceCount, setDifferenceCount] = useState(0);

  const onProductSelect = useCallback((productIds: string[]) => {
    setSelectedIds(productIds);
  }, []);

  const removeProduct = useCallback((productId: string) => {
    setSelectedIds(prev => prev.filter(id => id !== productId));
  }, []);

  const onDiffChange = useCallback((count: number) => {
    setDifferenceCount(count);
  }, []);

  return (
    <div style={{
      padding: '24px',
      background: '#fafbfc',
      height: '100%',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* 头部控制栏 */}
      <div style={{
        background: '#ffffff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
        border: '1px solid #f0f0f0'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              onClick={() => setSelectorShown(true)}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                marginLeft: '30px',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                letterSpacing: '-0.025em',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.3)';
              }}
            >
              选择产品对比 ({selectedIds.length})
            </button>
          </div>
        </div>

        {/* 控制选项 */}
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            fontSize: '14px',
            color: '#007AFF',
            background: '#f0f9ff',
            padding: '10px 18px',
            borderRadius: '24px',
            fontWeight: '500',
            display: 'inline-block',
            border: '1px solid #dbeafe',
            letterSpacing: '-0.025em'
          }}>
            已选择 {selectedIds.length} 个产品，共 {differenceCount} 个差异属性
          </div>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '14px',
            fontWeight: '500',
            color: '#d97706',
            background: '#fef3c7',
            padding: '10px 18px',
            borderRadius: '24px',
            cursor: 'pointer',
            border: '1px solid #fde68a',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#fde68a';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#fef3c7';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <input
              type="checkbox"
              checked={showDiff}
              onChange={(e) => setShowDiff(e.target.checked)}
              style={{
                width: '16px',
                height: '16px',
                accentColor: '#d97706',
                cursor: 'pointer'
              }}
            />
            只显示有差异的属性
          </label>
        </div>
      </div>

      {/* 产品对比卡片 */}
      <CompareTable
        selectedProductIds={selectedIds}
        onRemoveProduct={removeProduct}
        showDiff={showDiff}
        onDiffChange={onDiffChange}
      />

      {/* 产品选择弹窗 */}
      <ProductSelector
        visible={selectorShown}
        onVisibleChange={setSelectorShown}
        onSelect={onProductSelect}
        preSelectedIds={selectedIds}
      />

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(ProductCompare, process.env.WIDGET_PACKAGE_ID);
