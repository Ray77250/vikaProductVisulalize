import React, { useState, useCallback } from 'react';
import { initializeWidget } from '@apitable/widget-sdk';
import { Setting } from './setting';
import { ProductSelector } from './ProductSelector';
import { ComparisonTable } from './ComparisonTable';

// 主组件
export const ProductComparison: React.FC = () => {
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [differenceCount, setDifferenceCount] = useState(0);

  const handleProductSelect = useCallback((productIds: string[]) => {
    setSelectedProductIds(productIds);
  }, []);

  const handleRemoveProduct = useCallback((productId: string) => {
    setSelectedProductIds(prev => prev.filter(id => id !== productId));
  }, []);

  const handleDifferenceCountChange = useCallback((count: number) => {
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
              onClick={() => setSelectorVisible(true)}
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
              选择产品对比 ({selectedProductIds.length})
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
            已选择 {selectedProductIds.length} 个产品，共 {differenceCount} 个差异属性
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
                checked={showDifferencesOnly}
                onChange={(e) => setShowDifferencesOnly(e.target.checked)}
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
      <ComparisonTable
        selectedProductIds={selectedProductIds}
        onRemoveProduct={handleRemoveProduct}
        showDifferencesOnly={showDifferencesOnly}
        onDifferenceCountChange={handleDifferenceCountChange}
      />

      {/* 产品选择弹窗 */}
      <ProductSelector
        visible={selectorVisible}
        onVisibleChange={setSelectorVisible}
        onSelect={handleProductSelect}
      />

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(ProductComparison, process.env.WIDGET_PACKAGE_ID);
