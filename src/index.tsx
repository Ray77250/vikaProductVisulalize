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
      padding: '12px',
      fontFamily: 'Arial, sans-serif',
      background: '#f8f9fa',
      height: '100%',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* 头部控制栏 */}
      <div style={{ 
        background: '#f8f9fa',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '12px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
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
                padding: '6px 12px',
                background: '#5DADE2',
                marginLeft: '30px',
                color: 'white',
                border: 'none',
                borderRadius: '40px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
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
            color: 'rgb(108, 72, 135)',
            background: '#F0F0FF',
            padding: '6px 12px',
            borderRadius: '20px',
            fontWeight: '600',
            display: 'inline-block'
          }}>
            已选择 {selectedIds.length} 个产品，共 {differenceCount} 个差异属性
          </div>
          <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '14px',
              fontWeight: '600',
              color: 'rgb(108, 72, 135)',
              background: '#F0F0FF',
              padding: '6px 12px',
              borderRadius: '20px',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={showDiff}
                onChange={(e) => setShowDiff(e.target.checked)}
                style={{
                  width: '15px',
                  height: '15px',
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
      />

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(ProductCompare, process.env.WIDGET_PACKAGE_ID);
