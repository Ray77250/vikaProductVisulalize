import React, { useMemo, useCallback, useEffect, useState, useRef, useLayoutEffect } from 'react';
import { useDatasheet, useViewIds, useFields, useRecordsAll } from '@apitable/widget-sdk';

interface CompareTableProps {
  selectedProductIds: string[];
  onRemoveProduct: (productId: string) => void;
  showDiff?: boolean;
  onDiffChange?: (count: number) => void;
}

//产品对比表格
export const CompareTable: React.FC<CompareTableProps> = ({
  selectedProductIds,
  onRemoveProduct,
  showDiff = false,
  onDiffChange
}) => {
  const datasheet = useDatasheet();
  const viewsData = useViewIds(datasheet);
  const activeViewId = viewsData[0];
  const fields = useFields(activeViewId);
  const records = useRecordsAll();
  // 分组展开状态管理
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  // 存储每个分组中每个属性的实际最大高度
  const [rowHeights, setRowHeights] = useState<{ [groupKey: string]: { [attrKey: string]: number } }>({});
  // 用于跟踪是否已经测量过高度
  const [measured, setMeasured] = useState(false);
  // 存储属性行元素的引用
  const rowRefs = useRef<{ [key: string]: HTMLElement }>({});

  // 切换分组展开状态
  const toggleGroup = useCallback((category: string) => {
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

  // 获取产品显示标题
  const getTitle = useCallback((record: any) => {
    // 使用产品分类字段作为标题
    const categoryField = fields.find(field =>
      field.name.includes('产品分类')
    );

    if (categoryField) {
      const categoryValue = record.getCellValueString(categoryField.id);
      if (categoryValue && categoryValue.trim()) {
        let processedValue = categoryValue.trim();
        // 如果包含"/"符号，删除第一个"/"前的文字和第一个"/"
        const slashIndex = processedValue.indexOf('/');
        if (slashIndex !== -1) {
          processedValue = processedValue.substring(slashIndex + 1);
        }
        return processedValue;
      } else {
        return '未分类产品';
      }
    }
    return record.title || '未命名产品';
  }, [fields]);

  // 获取选中的产品数据
  const selectedData = useMemo(() => {
    return selectedProductIds.map(id => {
      const record = records.find(r => r.id === id);
      if (!record) return null;

      const productData: any = {
        id: record.id,
        title: record.title,
        displayTitle: getTitle(record),
      };

      fields.forEach(field => {
        productData[field.name] = record.getCellValue(field.id);
        productData[`${field.name}_string`] = record.getCellValueString(field.id);
      });

      return productData;
    }).filter(Boolean);
  }, [selectedProductIds, records, fields, getTitle]);

  // 按分类分组属性
  const groupedAttrs = useMemo(() => {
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
  const hasDiffs = useCallback((attributeName: string) => {
    const values = selectedData.map(product => product[`${attributeName}_string`] || '');
    return new Set(values).size > 1;
  }, [selectedData]);

  // 计算每个分组实际显示的属性数量
  const dispGroups = useMemo(() => {
    return groupedAttrs.map(group => {
      let displayCount = 0;
      group.attributes.forEach(attributeName => {
        const hasDiff = hasDiffs(attributeName);
        if (!showDiff || hasDiff) {
          displayCount++;
        }
      });
      return {
        ...group,
        displayCount
      };
    });
  }, [groupedAttrs, hasDiffs, showDiff]);

  // 初始化分组展开状态
  useEffect(() => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      groupedAttrs.forEach(group => newSet.add(group.category));
      return newSet;
    });
  }, [dispGroups]);

  const diffCount = useMemo(() => {
    let count = 0;
    fields.forEach(field => {
      if (hasDiffs(field.name)) {
        count++;
      }
    });
    return count;
  }, [fields, hasDiffs]);

  // 当差异数量发生变化时，调用回调函数
  useEffect(() => {
    if (onDiffChange) {
      onDiffChange(diffCount);
    }
  }, [diffCount, onDiffChange]);

  // 计算是否需要居中显示（如果没有超出屏幕宽度就居中）
  const shouldCenter = useMemo(() => {
    if (typeof window === 'undefined') return false;

    const cardWidth = 370;
    const gap = 20;
    const padding = 40;
    const totalWidth = selectedData.length * cardWidth + (selectedData.length - 1) * gap + padding;

    return totalWidth <= window.innerWidth;
  }, [selectedData.length]);

  // 处理包含逗号的数据，自动换行显示
  const formatValue = useCallback((value: string) => {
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

  // 测量并更新每个分组中各属性的实际最大高度
  useLayoutEffect(() => {
    if (measured) return;

    const heights: { [groupKey: string]: { [attrKey: string]: number } } = {};

    dispGroups.forEach(group => {
      if (!expandedGroups.has(group.category)) return;

      const gKey = group.category;
      heights[gKey] = {};

      group.attributes.forEach(attr => {
        let maxH = 0;

        selectedData.forEach(product => {
          const k = `${gKey}-${attr}-${product.id}`;
          const el = rowRefs.current[k];
          if (el) maxH = Math.max(maxH, el.offsetHeight);
        });

        heights[gKey][attr] = Math.max(maxH, 40);
      });
    });

    setRowHeights(heights);
    setMeasured(true);
  }, [dispGroups, expandedGroups, selectedData, measured]);

  // 当分组展开状态或数据变化时，重置测量状态
  useEffect(() => {
    setMeasured(false);
    rowRefs.current = {};
  }, [expandedGroups, selectedData]);

  if (selectedData.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 20px',
        color: '#86868b',
        fontSize: '16px',
        fontWeight: '400',
        lineHeight: '1.5'
      }}>
        请先选择要对比的产品
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      background: '#fafbfc',
      flex: 1,
      overflow: 'auto',
      WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'thin',
      scrollbarColor: '#c1c1c1 transparent'
    }}>

      {/* 水平滚动容器 - 包含头部和内容 */}
      <div style={{
        minWidth: '100%',
        paddingBottom: '20px'
      }}>

        {/* 产品头部区域 - 垂直固定，水平跟随 */}
        <div style={{
          display: 'flex',
          gap: '20px',
          width: 'fit-content',
          minWidth: '100%',
          padding: '20px 20px 0 20px',
          justifyContent: shouldCenter ? 'center' : 'flex-start',
          position: 'sticky',
          top: '0px',
          zIndex: 100,
          background: '#fafbfc'
        }}>
          {selectedData.map((product, index) => (
            <div key={`header-${product.id}`} style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '20px',
              color: 'white',
              textAlign: 'center',
              borderRadius: '16px 16px 0 0',
              width: '370px',
              flexShrink: 0,
              position: 'relative',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3), 0 2px 6px rgba(118, 75, 162, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{
                fontSize: '16px',
                fontWeight: '900',
                letterSpacing: '-0.022em',
                lineHeight: '1.2'
              }}>
                {product.displayTitle}
              </div>
              <button
                onClick={() => onRemoveProduct(product.id)}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '5px',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '800',
                  lineHeight: '1', 
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255, 255, 255, 0.2)',
                  zIndex: 10,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.9)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
                title="移除产品"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* 产品内容网格 */}
        <div style={{
          display: 'flex',
          gap: '20px',
          width: 'fit-content',
          minWidth: '100%',
          padding: '0 20px 20px 20px',
          justifyContent: shouldCenter ? 'center' : 'flex-start'
        }}>
          {selectedData.map((product, index) => (
            <div key={product.id} style={{
              background: '#ffffff',
              borderRadius: '0 0 16px 16px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
              border: '1px solid #f0f0f0',
              borderTop: '1px solid #e0e0e0',
              overflow: 'visible',
              cursor: 'pointer',
              height: 'fit-content',
              width: '370px',
              flexShrink: 0,
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)';
              }}
            >
              {/* 产品属性内容 */}
              <div style={{
                padding: '0',
                width: '100%',
              }}>
                {dispGroups.map(group => {
                  const isExpanded = expandedGroups.has(group.category);
                  return (
                    <div key={group.category} style={{
                      borderBottom: '1px solid #f0f0f0'
                    }}>
                      {/* 分组标题 */}
                      <button
                        onClick={() => toggleGroup(group.category)}
                        style={{
                          background: '#fafbfc',
                          padding: '14px 10px',
                          border: 'none',
                          borderBottom: '1px solid #f0f0f0',
                          width: '100%',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f8fafc';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#fafbfc';
                        }}
                      >
                        <div style={{
                          fontWeight: 'bolder',
                          color: '#1d1d1f',
                          fontSize: '18px',
                          marginRight: '12px',
                          letterSpacing: '-0.025em'
                        }}>
                          {group.category}
                          <span style={{
                            color: '#86868b',
                            fontWeight: '400',
                            marginLeft: '6px'
                          }}>
                            {group.displayCount}
                          </span>
                        </div>
                        <div style={{
                          fontSize: '14px',
                          color: '#86868b',
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          background: 'rgba(0, 0, 0, 0.02)'
                        }}>
                          ⌃
                        </div>
                      </button>

                      {/* 属性列表 */}
                      {isExpanded && (
                        <div style={{
                          padding: '0'
                        }}>
                          {group.attributes.map(attributeName => {
                            const hasDiff = hasDiffs(attributeName);
                            if (showDiff && !hasDiff) return null;

                            const rowKey = `${group.category}-${attributeName}-${product.id}`;
                            const measuredHeight = rowHeights[group.category]?.[attributeName];

                            return (
                              <div key={attributeName}
                                ref={(el) => {
                                  if (el && !measured) {
                                    rowRefs.current[rowKey] = el;
                                  }
                                }}
                                style={{
                                  display: 'flex',
                                  background: hasDiff ? '#fffbeb' : '#ffffff',
                                  borderBottom: '1px solid #f7f8f9',
                                  padding: '2px 0',
                                  transition: 'all 0.15s ease',
                                  ...(measured && measuredHeight ? { height: `${measuredHeight}px` } : {}),
                                  minHeight: '40px'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = hasDiff ? '#fef3c7' : '#fafbfc';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = hasDiff ? '#fffbeb' : '#ffffff';
                                }}>
                                {/* 属性名称 */}
                                <div style={{
                                  flex: '0 25%',
                                  padding: '12px 0px 12px 10px',
                                  fontWeight: '500',
                                  color: '#1d1d1f',
                                  fontSize: '14px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  letterSpacing: '-0.025em'
                                }}>
                                  {attributeName}
                                </div>

                                {/* 属性值 */}
                                <div style={{
                                  flex: '1',
                                  padding: '12px 5px 12px 0px',
                                  fontSize: '14px',
                                  color: hasDiff ? '#d97706' : '#424245',
                                  fontWeight: '400',
                                  textAlign: 'center',
                                  wordBreak: 'break-word',
                                  lineHeight: '1.4',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'visible'
                                }}>
                                  {formatValue(product[`${attributeName}_string`] || '—')}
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

      </div>
    </div>
  );
};

