import React, { useState, useMemo } from 'react';
import { initializeWidget, useDatasheet, useViewsMeta, useFields, useRecordsAll, useActiveViewId } from '@apitable/widget-sdk';
import { Setting } from './setting';

export const HelloWorld: React.FC = () => {
  const [selectedView, setSelectedView] = useState<string | undefined>();
  const [showDetails, setShowDetails] = useState(false);

  // 获取基础数据
  const datasheet = useDatasheet();
  const activeViewId = useActiveViewId();
  const viewsMeta = useViewsMeta();
  const currentViewId = selectedView || activeViewId;

  // 获取字段和记录
  const fields = useFields(currentViewId);
  const records = useRecordsAll();

  // 处理记录数据，添加字段值的映射
  const processedRecords = useMemo(() => {
    return records.map(record => {
      const recordData: any = {
        id: record.id,
        title: record.title,
      };

      // 获取所有字段的值
      fields.forEach(field => {
        recordData[field.name] = record.getCellValue(field.id);
        // 同时保存字符串格式的值用于显示
        recordData[`${field.name}_string`] = record.getCellValueString(field.id);
      });

      return recordData;
    });
  }, [records, fields]);

  // 调试日志
  console.log('多维表数据:', {
    datasheet: datasheet?.name,
    activeViewId,
    fields,
    records: records.slice(0, 3), // 只显示前3条记录
    viewsMeta
  });

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      {/* 标题区域 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ color: '#333', marginBottom: '10px' }}>多维表数据查看器</h1>
        <div style={{
          background: '#f5f5f5',
          padding: '15px',
          borderRadius: '8px',
          border: '1px solid #ddd'
        }}>
          <p><strong>多维表名称:</strong> {datasheet?.name || '加载中...'}</p>
          <p><strong>总记录数:</strong> {records.length}</p>
          <p><strong>字段数:</strong> {fields.length}</p>
          <p><strong>当前视图:</strong> {viewsMeta.find(v => v.id === currentViewId)?.name || '默认视图'}</p>
        </div>
      </div>

      {/* 视图选择器 */}
      {viewsMeta.length > 1 && (
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', marginRight: '10px' }}>选择视图:</label>
          <select
            value={currentViewId || ''}
            onChange={(e) => setSelectedView(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              background: 'white'
            }}
          >
            {viewsMeta.map(view => (
              <option key={view.id} value={view.id}>
                {view.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 字段信息 */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ color: '#555', borderBottom: '2px solid #007bff', paddingBottom: '5px' }}>
          字段信息
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '10px',
          marginTop: '10px'
        }}>
          {fields.map(field => (
            <div key={field.id} style={{
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              background: '#fafafa'
            }}>
              <strong style={{ color: '#007bff' }}>{field.name}</strong>
              <br />
              <small style={{ color: '#666' }}>
                类型: {field.type} | ID: {field.id}
              </small>
            </div>
          ))}
        </div>
      </div>

      {/* 记录数据 */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h2 style={{ color: '#555', borderBottom: '2px solid #28a745', paddingBottom: '5px' }}>
            记录数据 ({processedRecords.length} 条)
          </h2>
          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              padding: '8px 16px',
              background: showDetails ? '#dc3545' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {showDetails ? '隐藏详情' : '显示详情'}
          </button>
        </div>

        {/* 记录列表 */}
        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
          {processedRecords.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
              暂无数据或数据正在加载中...
            </p>
          ) : (
            processedRecords.map((record, index) => (
              <div key={record.id} style={{
                marginBottom: '10px',
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                background: index % 2 === 0 ? '#fafafa' : 'white'
              }}>
                {/* 记录标题 */}
                <div style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: '#333',
                  marginBottom: '10px',
                  paddingBottom: '5px',
                  borderBottom: '1px solid #eee'
                }}>
                  {record.title || `记录 ${index + 1}`}
                </div>

                {/* 详情内容 */}
                {showDetails && (
                  <div>
                    <div style={{ marginBottom: '10px', fontSize: '12px', color: '#666' }}>
                      <strong>记录ID:</strong> {record.id}
                    </div>

                    {/* 字段值表格 */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                      gap: '10px'
                    }}>
                      {fields.map(field => (
                        <div key={field.id} style={{
                          padding: '8px',
                          background: '#f8f9fa',
                          borderRadius: '4px',
                          border: '1px solid #e9ecef'
                        }}>
                          <div style={{ fontWeight: 'bold', color: '#495057', fontSize: '12px' }}>
                            {field.name}
                          </div>
                          <div style={{
                            color: '#212529',
                            wordBreak: 'break-word',
                            fontSize: '14px',
                            marginTop: '2px'
                          }}>
                            {record[`${field.name}_string`] || '空值'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 简要信息 */}
                {!showDetails && (
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '15px',
                    fontSize: '13px',
                    color: '#666'
                  }}>
                    {fields.slice(0, 3).map(field => (
                      <span key={field.id}>
                        <strong>{field.name}:</strong> {record[`${field.name}_string`] || '空'}
                      </span>
                    ))}
                    {fields.length > 3 && (
                      <span style={{ color: '#999' }}>
                        ...还有{fields.length - 3}个字段
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 设置组件 */}
      <Setting />
    </div>
  );
};

initializeWidget(HelloWorld, process.env.WIDGET_PACKAGE_ID);
