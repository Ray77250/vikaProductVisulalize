import React, { useMemo, useCallback } from 'react';
import { useActiveViewId, useFields, useRecordsAll } from '@apitable/widget-sdk';

interface Product {
  id: string;
  title: string;
  brand?: string;
  image?: string;
  [key: string]: any;
}

interface ComparisonTableProps {
  selectedProducts: Product[];
  onRemoveProduct: (productId: string) => void;
  showDifferencesOnly?: boolean;
  categories: string[];
}

// ComparisonTable 组件 - 产品对比表格
export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  selectedProducts,
  onRemoveProduct,
  showDifferencesOnly = false,
  categories
}) => {
  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);
  const records = useRecordsAll();

  // 获取所有产品数据
  const allProductsData = useMemo(() => {
    const productMap = new Map<string, any>();
    records.forEach(record => {
      const productData: any = {
        id: record.id,
        title: record.title,
      };

      fields.forEach(field => {
        productData[field.name] = record.getCellValue(field.id);
        productData[`${field.name}_string`] = record.getCellValueString(field.id);
      });

      productMap.set(record.id, productData);
    });
    return productMap;
  }, [records, fields]);

  // 获取选中的产品数据
  const selectedProductData = useMemo(() => {
    return selectedProducts.map(product => allProductsData.get(product.id)).filter(Boolean);
  }, [selectedProducts, allProductsData]);

  // 按分类分组属性
  const groupedAttributes = useMemo(() => {
    const groups: { [key: string]: { category: string; attributes: string[] } } = {};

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

      if (!groups[category]) {
        groups[category] = { category, attributes: [] };
      }
      groups[category].attributes.push(field.name);
    });

    return Object.values(groups);
  }, [fields]);

  // 检查属性是否有差异
  const hasDifferences = useCallback((attributeName: string) => {
    const values = selectedProductData.map(product => product[`${attributeName}_string`] || '');
    return new Set(values).size > 1;
  }, [selectedProductData]);

  if (selectedProductData.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px',
        color: '#666',
        fontSize: '16px'
      }}>
        请先选择要对比的产品
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      padding: '15px',
      background: '#f8f9fa'
    }}>
      {/* 大卡片容器 */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: '1px solid #e9ecef',
        overflow: 'hidden'
      }}>
        {/* 卡片标题 */}
        <div style={{
          padding: '16px 20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <h2 style={{
            margin: '0',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            产品对比 ({selectedProductData.length} 个产品)
          </h2>
        </div>

        {/* 对比表格 */}
        <div style={{
          overflowX: 'auto',
          overflowY: 'auto',
          maxHeight: '70vh'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            {/* 表头 */}
            <thead>
              <tr>
                <th style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  borderBottom: '2px solid #e9ecef',
                  background: '#f8f9fa',
                  fontWeight: '600',
                  color: '#495057',
                  position: 'sticky',
                  left: 0,
                  zIndex: 10,
                  minWidth: '140px',
                  fontSize: '13px'
                }}>
                  属性
                </th>
                {selectedProductData.map((product, index) => (
                  <th key={product.id} style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    borderBottom: '2px solid #e9ecef',
                    background: '#f8f9fa',
                    fontWeight: '600',
                    minWidth: '160px',
                    position: 'relative',
                    fontSize: '13px'
                  }}>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        color: '#333',
                        textAlign: 'center',
                        fontWeight: '600'
                      }}>
                        {product.title || '未命名产品'}
                      </div>
                      {product.brand && (
                        <div style={{
                          fontSize: '11px',
                          color: '#6c757d',
                          fontWeight: '400'
                        }}>
                          {product.brand}
                        </div>
                      )}
                      <button
                        onClick={() => onRemoveProduct(product.id)}
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 5,
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                        }}
                        title="移除产品"
                      >
                        ×
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* 表体 */}
            <tbody>
              {groupedAttributes.map(group => (
                <React.Fragment key={group.category}>
                  {/* 分组行 */}
                  <tr>
                    <td colSpan={selectedProductData.length + 1} style={{
                      padding: '10px 16px',
                      background: '#f1f3f4',
                      fontWeight: '600',
                      color: '#495057',
                      borderBottom: '1px solid #e9ecef',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {group.category}
                    </td>
                  </tr>

                  {/* 属性行 */}
                  {group.attributes.map(attributeName => {
                    const hasDiff = hasDifferences(attributeName);
                    if (showDifferencesOnly && !hasDiff) return null;

                    return (
                      <tr key={attributeName} style={{
                        background: hasDiff ? '#fff8e1' : 'white',
                        transition: 'background 0.2s ease'
                      }}>
                        <td style={{
                          padding: '10px 16px',
                          borderBottom: '1px solid #e9ecef',
                          background: '#fafafa',
                          fontWeight: '500',
                          position: 'sticky',
                          left: 0,
                          zIndex: 5,
                          fontSize: '12px',
                          color: '#495057'
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            {attributeName}
                            {hasDiff && (
                              <span style={{
                                color: '#f57c00',
                                fontSize: '11px',
                                fontWeight: 'bold'
                              }}>
                                ⚠️
                              </span>
                            )}
                          </div>
                        </td>
                        {selectedProductData.map(product => (
                          <td key={product.id} style={{
                            padding: '10px 16px',
                            textAlign: 'center',
                            borderBottom: '1px solid #e9ecef',
                            borderLeft: '1px solid #f0f0f0',
                            background: hasDiff ? '#fff8e1' : 'white',
                            fontSize: '12px',
                            color: hasDiff ? '#f57c00' : '#212529',
                            fontWeight: hasDiff ? '600' : '400'
                          }}>
                            <div style={{
                              wordBreak: 'break-word',
                              lineHeight: '1.4'
                            }}>
                              {product[`${attributeName}_string`] || '—'}
                            </div>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
