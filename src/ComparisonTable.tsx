import React, { useMemo, useCallback, useEffect, useState } from 'react';
import { useActiveViewId, useFields, useRecordsAll } from '@apitable/widget-sdk';

interface ComparisonTableProps {
  selectedProductIds: string[];
  onRemoveProduct: (productId: string) => void;
  showDifferencesOnly?: boolean;
  onDifferenceCountChange?: (count: number) => void;
}

// ComparisonTable 组件 - 产品对比表格
export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  selectedProductIds,
  onRemoveProduct,
  showDifferencesOnly = false,
  onDifferenceCountChange
}) => {
  const activeViewId = useActiveViewId();
  const fields = useFields(activeViewId);
  const records = useRecordsAll();

  // 分组展开状态管理
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // 切换分组展开状态
  const toggleGroupExpansion = useCallback((category: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  }, []);

  // 获取产品显示标题 - 使用第二列字段
  const getProductDisplayTitle = useCallback((record: any) => {
    // 使用第二列字段（索引为1）
    if (fields.length > 1) {
      const secondField = fields[1];
      return record.getCellValueString(secondField.id) || '未命名产品';
    }
    return record.title || '未命名产品';
  }, [fields]);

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
    const groups: { [key: string]: { category: string; attributes: string[]; displayCount: number } } = {};
    fields.forEach(field => {
      // 优先使用字段描述进行分组，如果没有描述则使用"其他属性"
      const descKey = (field.description && field.description.trim()) ? field.description.trim() : '其他属性';
        // 如果还没有这个描述的分组，就创建一个新分组
        if (!groups[descKey]) {
          let shortName = descKey;
          if (descKey.length > 10) {
            shortName = descKey.substring(0, 10) + '...';
          }
          groups[descKey] = {
            category: shortName,
            attributes: [],
            displayCount: 0
          };
        }
        groups[descKey].attributes.push(field.name);
    });

    // 对分组进行排序，将"其他属性"分组排在最后
    const groupValues = Object.values(groups);
    return groupValues.sort((a, b) => {
      if (a.category === '其他属性') return 1;
      if (b.category === '其他属性') return -1;
      return 0;
    });
  }, [fields]);

  // 检查属性是否有差异
  const hasDifferences = useCallback((attributeName: string) => {
    const values = selectedProductData.map(product => product[`${attributeName}_string`] || '');
    return new Set(values).size > 1;
  }, [selectedProductData]);

  // 计算每个分组实际显示的属性数量（考虑差异筛选）
  const groupedAttributesWithDisplayCount = useMemo(() => {
    return groupedAttributes.map(group => {
      let displayCount = 0;
      group.attributes.forEach(attributeName => {
        const hasDiff = hasDifferences(attributeName);
        if (!showDifferencesOnly || hasDiff) {
          displayCount++;
        }
      });
      return {
        ...group,
        displayCount
      };
    });
  }, [groupedAttributes, hasDifferences, showDifferencesOnly]);

  // 初始化分组展开状态 - 默认全部展开
  useEffect(() => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      groupedAttributes.forEach(group => newSet.add(group.category));
      return newSet;
    });
  }, [groupedAttributesWithDisplayCount]);

  const differenceCount = useMemo(() => {
    let count = 0;
    fields.forEach(field => {
      if (hasDifferences(field.name)) {
        count++;
      }
    });
    return count;
  }, [fields, hasDifferences]);

  // 当差异数量发生变化时，调用回调函数
  useEffect(() => {
    if (onDifferenceCountChange) {
      onDifferenceCountChange(differenceCount);
    }
  }, [differenceCount, onDifferenceCountChange]);

  // 计算是否需要居中显示（如果没有超出屏幕宽度就居中）
  const shouldCenterCards = useMemo(() => {
    if (typeof window === 'undefined') return false;

    const cardWidth = 300; 
    const gap = 20; 
    const padding = 40; 
    const totalWidth = selectedProductData.length * cardWidth + (selectedProductData.length - 1) * gap + padding;

    return totalWidth <= window.innerWidth;
  }, [selectedProductData.length]);

  // 处理包含逗号的数据，自动换行显示
  const formatCellValue = useCallback((value: string) => {
    if (!value || value === '—') return value;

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
        display: 'flex',
        gap: '20px',
        marginBottom: '20px',
        width: '100%',
        minHeight: 'fit-content',
        overflowX: 'auto',
        paddingBottom: '10px',
        paddingLeft: '20px',
        paddingRight: '20px',
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'thin',
        scrollbarColor: '#c1c1c1 transparent',
        justifyContent: shouldCenterCards ? 'center' : 'flex-start'
      }}>
        {selectedProductData.map((product, index) => (
          <div key={product.id} style={{
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            border: '1px solid #e9ecef',
            overflow: 'visible',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            cursor: 'pointer',
            height: 'fit-content',
            width: '300px',
            flexShrink: 0
          }}
          >
            {/* 产品卡片头部 */}
            <div style={{
              background: '#5DADE2',
              padding: '16px',
              color: 'white',
              textAlign: 'center',
              position: 'relative',
              borderRadius: '16px 16px 0 0'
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
                  top: '-2px',
                  right: '-2px',
                  color: '#8B4F5D',
                  border: 'none',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(251, 233, 244, 0.8)',
                  zIndex: 10
                }}
                title="移除产品"
              >
                ×
              </button>
            </div>

            {/* 产品属性内容 */}
            <div style={{
              padding: '0',
              width: '100%',
            }}>
              {groupedAttributesWithDisplayCount.map(group => {
                const isExpanded = expandedGroups.has(group.category);
                return (
                  <div key={group.category} style={{
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    {/* 分组标题 - 可点击展开/收起 */}
                    <button
                      onClick={() => toggleGroupExpansion(group.category)}
                      style={{
                        background: '#f8f9fa',
                        padding: '12px 16px',
                        border: 'none',
                        borderBottom: '2px solid #5DADE2',
                        width: '100%',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#f8f9fa'}
                    >
                      <div style={{
                        fontWeight: '600',
                        color: '#495057',
                        fontSize: '14px',
                        marginRight: '8px'
                      }}>
                        {group.category}({group.displayCount})
                      </div>
                      <div style={{
                        fontSize: '10px',
                        color: '#6c757d',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        ▼
                      </div>
                    </button>

                    {/* 属性列表 - 根据展开状态显示 */}
                    {isExpanded && (
                      <div style={{
                        padding: '0'
                      }}>
                    {group.attributes.map(attributeName => {
                      const hasDiff = hasDifferences(attributeName);
                      if (showDifferencesOnly && !hasDiff) return null;

                      return (
                        <div key={attributeName} style={{
                          display: 'flex',
                          background: hasDiff ? '#fff3cd' : '#f8f9fa',
                          transition: 'background 0.2s ease'
                        }}>
                          {/* 属性名称 */}
                          <div style={{
                            flex: '0 40%',
                            padding: '12px 16px',
                            fontWeight: '600',
                            color: '#495057',
                            fontSize: '13px',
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
                    )}
                  </div>
                );
              })}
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
