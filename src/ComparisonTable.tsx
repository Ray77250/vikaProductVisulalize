import React, { useMemo, useCallback } from 'react';
import { useActiveViewId, useFields, useRecordsAll } from '@apitable/widget-sdk';

interface ComparisonTableProps {
  selectedProductIds: string[];
  onRemoveProduct: (productId: string) => void;
  showDifferencesOnly?: boolean;
  selectedFieldId?: string | null;
}

// ComparisonTable 组件 - 产品对比表格
export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  selectedProductIds,
  onRemoveProduct,
  showDifferencesOnly = false,
  selectedFieldId
}) => {
  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);
  const records = useRecordsAll();

  // 获取产品显示标题
  const getProductDisplayTitle = useCallback((record: any) => {
    if (selectedFieldId) {
      const field = fields.find(f => f.id === selectedFieldId);
      if (field) {
        return record.getCellValueString(selectedFieldId) || '未命名产品';
      }
    }
    return record.title || '未命名产品';
  }, [selectedFieldId, fields]);

  // 获取选中的产品数据
  const selectedProductData = useMemo(() => {
    return selectedProductIds.map(id => {
      const record = records.find(r => r.id === id);
      if (!record) return null;

      const productData: any = {
        id: record.id,
        title: record.title,
        displayTitle: getProductDisplayTitle(record),
      };

      fields.forEach(field => {
        productData[field.name] = record.getCellValue(field.id);
        productData[`${field.name}_string`] = record.getCellValueString(field.id);
      });

      return productData;
    }).filter(Boolean);
  }, [selectedProductIds, records, fields, getProductDisplayTitle]);

  // 按分类分组属性
  const groupedAttributes = useMemo(() => {
    const groups: { [key: string]: { category: string; attributes: string[]; description: string } } = {};

    fields.forEach(field => {
      let category = '其他属性';

      // 优先使用字段描述进行分组
      if (field.description && field.description.trim()) {
        // 使用描述内容作为分组的唯一标识
        const descKey = field.description.trim();

        // 如果还没有这个描述的分组，就创建一个新分组
        if (!groups[descKey]) {
          // 尝试从描述中提取更简洁的分组名
          let shortName = descKey;
          // 如果描述太长，使用前20个字符作为分组名
          if (descKey.length > 20) {
            shortName = descKey.substring(0, 20) + '...';
          }
          // 检查描述中是否包含分组标记
          const bracketMatch = descKey.match(/【([^】]+)】|\[([^\]]+)\]/);
          if (bracketMatch) {
            shortName = bracketMatch[1] || bracketMatch[2];
          }

          groups[descKey] = {
            category: shortName,
            attributes: [],
            description: descKey
          };
        }
        groups[descKey].attributes.push(field.name);
      } else {
        // 如果没有描述，回退到原来的字段名分组方式
        const bracketMatch = field.name.match(/【([^】]+)】/);
        if (bracketMatch) {
          category = bracketMatch[1];
        }

        const descKey = `no_desc_${category}`;
        if (!groups[descKey]) {
          groups[descKey] = {
            category: category,
            attributes: [],
            description: '无描述的字段'
          };
        }
        groups[descKey].attributes.push(field.name);
      }
    });

    return Object.values(groups);
  }, [fields]);

  // 检查属性是否有差异
  const hasDifferences = useCallback((attributeName: string) => {
    const values = selectedProductData.map(product => product[`${attributeName}_string`] || '');
    return new Set(values).size > 1;
  }, [selectedProductData]);

  // 处理包含逗号的数据，自动换行显示
  const formatCellValue = useCallback((value: string) => {
    if (!value || value === '—') return value;

    // 检查是否包含逗号，如果有则按逗号分割并换行显示
    if (value.includes(',')) {
      const items = value.split(',').map(item => item.trim()).filter(item => item.length > 0);
      return items.map((item, index) => (
        <div key={index} style={{ marginBottom: index < items.length - 1 ? '4px' : '0' }}>
          {item}
        </div>
      ));
    }

    return value;
  }, []);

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
      padding: '20px 20px 0 20px',
      background: '#f8f9fa',
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
      WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'thin',
      scrollbarColor: '#c1c1c1 transparent'
    }}>

      {/* 产品卡片网格 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, 300px)`,
        gap: '20px',
        marginBottom: '20px',
        justifyContent: 'center',
        width: '100%',
        minHeight: 'fit-content'
      }}>
        {selectedProductData.map((product, index) => (
          <div key={product.id} style={{
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            border: '1px solid #e9ecef',
            overflow: 'hidden',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            cursor: 'pointer',
            height: 'fit-content',
            maxHeight: '480px'
          }}
          >
            {/* 产品卡片头部 - 固定区域 */}
            <div style={{
              position: 'sticky',
              top: '0',
              zIndex: 10,
              background: '#5DADE2',
              padding: '16px',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '18px',
                fontWeight: '600'
              }}>
                {product.displayTitle}
              </div>
              <button
                onClick={() => onRemoveProduct(product.id)}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="移除产品"
              >
                ×
              </button>
            </div>

            {/* 产品属性内容 - 可滚动区域 */}
            <div style={{
              maxHeight: '400px',
              overflowY: 'auto',
              padding: '0',
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'thin',
              scrollbarColor: '#c1c1c1 transparent',
              width: '100%'
            }}>
              {groupedAttributes.map(group => (
                <div key={group.category} style={{
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  {/* 分组标题 */}
                  <div style={{
                    background: '#f8f9fa',
                    padding: '12px 16px',
                    borderBottom: '1px solid #dee2e6',
                    textAlign: 'center',
                    width: '100%'
                  }}>
                    <div style={{
                      fontWeight: '600',
                      color: '#495057',
                      fontSize: '14px'
                    }}>
                      {group.category}
                    </div>
                  </div>

                  {/* 属性列表 */}
                  <div style={{
                    padding: '0'
                  }}>
                    {group.attributes.map(attributeName => {
                      const hasDiff = hasDifferences(attributeName);
                      if (showDifferencesOnly && !hasDiff) return null;

                      return (
                        <div key={attributeName} style={{
                          display: 'flex',
                          borderBottom: '1px solid #f8f9fa',
                          background: hasDiff ? '#fff3cd' : 'white',
                          transition: 'background 0.2s ease'
                        }}>
                          {/* 属性名称 */}
                          <div style={{
                            flex: '0 40%',
                            padding: '12px 16px',
                            background: '#f8f9fa',
                            fontWeight: '600',
                            color: '#495057',
                            fontSize: '13px',
                            borderRight: '1px solid #e9ecef',
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            {attributeName}
                          </div>

                          {/* 属性值 */}
                          <div style={{
                            flex: '1',
                            padding: '12px 16px',
                            fontSize: '13px',
                            color: hasDiff ? '#856404' : '#212529',
                            fontWeight: hasDiff ? '600' : '400',
                            textAlign: 'center',
                            wordBreak: 'break-word',
                            lineHeight: '1.4'
                          }}>
                            {formatCellValue(product[`${attributeName}_string`] || '—')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 差异提示 */}
      {showDifferencesOnly && (
        <div style={{
          background: 'white',
          borderRadius: '8px',
          padding: '12px 16px',
          border: '1px solid #dee2e6',
          textAlign: 'center',
          color: '#6c757d',
          marginTop: '16px'
        }}>
          <div style={{
            fontSize: '14px',
            fontWeight: '500'
          }}>
            仅显示差异
          </div>
        </div>
      )}
    </div>
  );
};
