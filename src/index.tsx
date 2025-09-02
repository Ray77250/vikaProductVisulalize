import React, { useState, useMemo, useCallback } from 'react';
import { initializeWidget, useFields, useRecordsAll, useActiveViewId } from '@apitable/widget-sdk';
import { Setting } from './setting';
import { ProductSelector } from './ProductSelector';
import { ComparisonTable } from './ComparisonTable';

interface Product {
  id: string;
  title: string;
  brand?: string;
  image?: string;
  [key: string]: any;
}

// 主组件
export const ProductComparison: React.FC = () => {
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);

  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);
  const records = useRecordsAll();

  // 获取选中的产品数据
  const selectedProducts = useMemo(() => {
    return selectedProductIds.map(id => {
      const record = records.find(r => r.id === id);
      if (!record) return null;

      const product: Product = {
        id: record.id,
        title: record.title || '',
        brand: (record.getCellValueString('品牌') ||
               record.getCellValueString('brand') ||
               '未知品牌'),
      };

      fields.forEach(field => {
        product[field.name] = record.getCellValue(field.id);
      });

      return product;
    }).filter(Boolean) as Product[];
  }, [selectedProductIds, records, fields]);

  // 获取分类信息
  const categories = useMemo(() => {
    const categorySet = new Set<string>();
    fields.forEach(field => {
      let category = '其他属性';

      // 根据字段ID或名称确定分类
      if (field.id === 'fldYikdAYw8kM' || field.name === '字段分组1' || field.name.includes('分组')) {
        category = '基本信息';
      } else if (field.name.includes('产品') || field.id === 'fldQLgSI45w1i' || field.id === 'fldraQDRdxIwP') {
        category = '产品信息';
      } else if (field.id === 'flddng0uEpQp4' || field.name === '字段名' || field.name.includes('字段名')) {
        category = '属性详情';
      }

      // 如果字段值是单选类型，可能包含分组信息
      if (field.type === 'SingleSelect' && field.name.includes('分组')) {
        category = '分类信息';
      }

      categorySet.add(category);
    });
    return Array.from(categorySet);
  }, [fields]);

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
      minHeight: '100vh'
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
            选择产品 ({selectedProducts.length}/4)
          </button>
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
            已选择 {selectedProducts.length} 个产品进行对比
          </div>
        </div>
      </div>

      {/* 产品对比卡片 */}
      <ComparisonTable
        selectedProducts={selectedProducts}
        onRemoveProduct={handleRemoveProduct}
        showDifferencesOnly={showDifferencesOnly}
        categories={categories}
      />

      {/* 产品选择弹窗 */}
      <ProductSelector
        visible={selectorVisible}
        onVisibleChange={setSelectorVisible}
        onSelect={handleProductSelect}
        maxSelection={4}
      />

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(ProductComparison, process.env.WIDGET_PACKAGE_ID);
