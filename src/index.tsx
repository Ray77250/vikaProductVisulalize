import React, { useState, useCallback } from 'react';
import { initializeWidget } from '@apitable/widget-sdk';
import { Setting } from './setting';
import { ProductSelector } from './ProductSelector';
import { ComparisonTable } from './ComparisonTable';
import { FieldSelector } from './FieldSelector';



// 主组件
export const ProductComparison: React.FC = () => {
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  
  const handleProductSelect = useCallback((productIds: string[]) => {
    setSelectedProductIds(productIds);
  }, []);

  const handleRemoveProduct = useCallback((productId: string) => {
    setSelectedProductIds(prev => prev.filter(id => id !== productId));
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
        background: 'white',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '12px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <h1 style={{
            margin: 0,
            color: '#333',
            fontSize: '16px'
          }}>
            产品对比可视化
          </h1>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <FieldSelector
              selectedFieldId={selectedFieldId}
              onFieldChange={setSelectedFieldId}
            />
            <button
              onClick={() => setSelectorVisible(true)}
              style={{
                padding: '6px 12px',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              选择产品 ({selectedProductIds.length})
            </button>
          </div>
        </div>

                {/* 控制选项 */}
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: '#666'
            }}>
              <input
                type="checkbox"
                checked={showDifferencesOnly}
                onChange={(e) => setShowDifferencesOnly(e.target.checked)}
              style={{
                width: '12px',
                height: '12px'
              }}
            />
            只显示有差异的属性
          </label>
          <div style={{
            fontSize: '12px',
            color: '#666'
          }}>
            已选择 {selectedProductIds.length} 个产品进行对比
          </div>
        </div>
      </div>

      {/* 产品对比卡片 */}
      <ComparisonTable
        selectedProductIds={selectedProductIds}
        onRemoveProduct={handleRemoveProduct}
        showDifferencesOnly={showDifferencesOnly}
        selectedFieldId={selectedFieldId}
      />

      {/* 产品选择弹窗 */}
      <ProductSelector
        visible={selectorVisible}
        onVisibleChange={setSelectorVisible}
        onSelect={handleProductSelect}
        selectedFieldId={selectedFieldId}
      />

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(ProductComparison, process.env.WIDGET_PACKAGE_ID);
