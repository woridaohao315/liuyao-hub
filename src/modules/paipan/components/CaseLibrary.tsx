import { useRef, useState } from 'react';
import type {
  CaseFilter,
  CaseStats,
  DivinationCaseRecord,
  VerificationStatus,
} from '../types/case.js';
import { getCoinSkin } from '../data/coinSkins.js';
import { METHOD_LABEL, VERIFICATION_LABEL } from '../data/najia.js';
import type { StorageBackend } from '../data/caseRepo.js';

interface CaseLibraryProps {
  cases: DivinationCaseRecord[];
  totalCount: number;
  stats: CaseStats;
  hexagramOptions: string[];
  loading: boolean;
  backend: StorageBackend;
  filter: CaseFilter;
  activeCaseId: string | null;
  notice: string;
  onChangeFilter: (next: CaseFilter) => void;
  onResetFilter: () => void;
  onSelectCase: (record: DivinationCaseRecord) => void;
  onUpdateMeta: (id: string, patch: { notes: string; verification: VerificationStatus }) => Promise<unknown>;
  onDeleteCase: (id: string) => Promise<void>;
  onExportJson: () => void;
  onImportJson: (rawText: string) => Promise<unknown>;
  onErrorNotice: (msg: string) => void;
}

export function CaseLibrary({
  cases,
  totalCount,
  stats,
  hexagramOptions,
  loading,
  backend,
  filter,
  activeCaseId,
  notice,
  onChangeFilter,
  onResetFilter,
  onSelectCase,
  onUpdateMeta,
  onDeleteCase,
  onExportJson,
  onImportJson,
  onErrorNotice,
}: CaseLibraryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editVerify, setEditVerify] = useState<VerificationStatus>('pending');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openEditor = (rec: DivinationCaseRecord) => {
    if (editingId === rec.id) {
      setEditingId(null);
      return;
    }
    setEditingId(rec.id);
    setEditNotes(rec.notes);
    setEditVerify(rec.verification);
    setConfirmDeleteId(null);
  };

  const saveEdit = async (id: string) => {
    await onUpdateMeta(id, { notes: editNotes, verification: editVerify });
    setEditingId(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      await onImportJson(text);
    } catch (err) {
      onErrorNotice(err instanceof Error ? `导入失败：${err.message}` : '导入失败：无法解析文件');
    }
  };

  const hasFilter =
    Boolean(filter.keyword) ||
    Boolean(filter.yongShen) ||
    Boolean(filter.verification) ||
    Boolean(filter.hexagram) ||
    Boolean(filter.dateFrom) ||
    Boolean(filter.dateTo);

  return (
    <section className="folio" id="case-library">
      <div className="folio-title-row">
        <span className="folio-kicker">卦例库</span>
        <span className="folio-rule-hint">
          {backend === 'indexeddb' ? 'IndexedDB 结构化存档' : 'localStorage 兼容存档'}
        </span>
      </div>

      <div className="case-toolbar-top">
        <div className="folio-rule-hint">共 {totalCount} 条记录，当前筛选显示 {cases.length} 条</div>
        <div className="case-actions-group">
          <button type="button" className="btn btn-sm" onClick={onExportJson} disabled={totalCount === 0}>
            导出 JSON
          </button>
          <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>
            导入 JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden-file-input"
            onChange={handleFileChange}
          />
        </div>
      </div>

      <div className="case-stats-strip">
        <span>总卦例<strong>{stats.total}</strong></span>
        <span className="stat-sep">｜</span>
        <span>
          待验<strong>{stats.pendingCount}</strong>
          ·已验<strong>{stats.verifiedCount}</strong>
          ·未验<strong>{stats.unverifiedCount}</strong>
        </span>
        <span className="stat-sep">｜</span>
        <span>
          动爻：静<strong>{stats.staticCount}</strong>
          ·单动<strong>{stats.singleMovingCount}</strong>
          ·多动<strong>{stats.multiMovingCount}</strong>
        </span>
        {stats.yongShenDistribution.length > 0 && (
          <>
            <span className="stat-sep">｜</span>
            <span>
              用神：
              {stats.yongShenDistribution
                .map((d) => `${d.label}(${d.count})`)
                .join('、')}
            </span>
          </>
        )}
      </div>

      {notice && <p className="case-notice">{notice}</p>}

      <div className="case-filters">
        <input
          type="search"
          aria-label="关键词搜索"
          placeholder="搜问题 / 本卦 / 变卦 / 备注"
          value={filter.keyword}
          onChange={(e) => onChangeFilter({ ...filter, keyword: e.target.value })}
        />
        <select
          aria-label="按本卦筛选"
          value={filter.hexagram}
          onChange={(e) => onChangeFilter({ ...filter, hexagram: e.target.value })}
        >
          <option value="">全部本卦</option>
          {hexagramOptions.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="按用神筛选"
          value={filter.yongShen}
          onChange={(e) => onChangeFilter({ ...filter, yongShen: e.target.value })}
        >
          <option value="">全部用神</option>
          <option value="父母">父母</option>
          <option value="官鬼">官鬼</option>
          <option value="妻财">妻财</option>
          <option value="子孙">子孙</option>
          <option value="兄弟">兄弟</option>
          <option value="世爻">世爻</option>
          <option value="应爻">应爻</option>
        </select>
        <select
          aria-label="按应验状态筛选"
          value={filter.verification}
          onChange={(e) =>
            onChangeFilter({ ...filter, verification: e.target.value as CaseFilter['verification'] })
          }
        >
          <option value="">全部状态</option>
          <option value="pending">待验</option>
          <option value="verified">已应验</option>
          <option value="unverified">未应验</option>
        </select>
      </div>

      <div className="case-date-row">
        <span>起卦日期</span>
        <input
          type="date"
          aria-label="起始日期"
          value={filter.dateFrom}
          onChange={(e) => onChangeFilter({ ...filter, dateFrom: e.target.value })}
        />
        <span>至</span>
        <input
          type="date"
          aria-label="结束日期"
          value={filter.dateTo}
          onChange={(e) => onChangeFilter({ ...filter, dateTo: e.target.value })}
        />
        {hasFilter && (
          <button type="button" className="btn btn-sm" onClick={onResetFilter}>
            清空筛选
          </button>
        )}
      </div>

      {loading ? (
        <p className="muted" style={{ fontSize: 13 }}>正在读取卦例档案……</p>
      ) : cases.length === 0 ? (
        <p className="muted" style={{ fontSize: 13 }}>
          {totalCount === 0 ? '暂无卦例记录，排盘后将自动保存于此。' : '当前筛选条件下无匹配卦例。'}
        </p>
      ) : (
        <div className="case-list" id="history-list">
          {cases.map((rec) => {
            const skin = getCoinSkin(rec.coinSkin);
            const isEditing = editingId === rec.id;
            const isConfirmDel = confirmDeleteId === rec.id;
            return (
              <article
                key={rec.id}
                className={`case-card${activeCaseId === rec.id ? ' is-active' : ''}`}
              >
                <div className="case-card-head">
                  <div className="case-card-title">
                    {rec.hexagramName}
                    {rec.changedHexagramName ? ` → ${rec.changedHexagramName}` : '（静卦）'}
                  </div>
                  <div className="case-badges">
                    {rec.isSample && <span className="mini-mark is-sample">示例</span>}
                    <span className="mini-mark">用神：{rec.yongShenChoice || '世爻'}</span>
                    <span className={`mini-mark verify-${rec.verification}`}>
                      {VERIFICATION_LABEL[rec.verification]}
                    </span>
                  </div>
                </div>

                <p className="case-card-q">{rec.question || '（未填写所问之事）'}</p>

                <div className="case-card-meta">
                  <span>{rec.castDate.replace('T', ' ')}</span>
                  <span>{METHOD_LABEL[rec.method] || rec.method}</span>
                  <span>爻值：[{rec.yaoValues.join(',')}]</span>
                  <span>铜钱：{skin.shortName}·{skin.material}</span>
                </div>

                {rec.notes && !isEditing && (
                  <p className="case-card-notes">{rec.notes}</p>
                )}

                <div className="case-card-ops">
                  <button type="button" className="btn btn-sm" onClick={() => onSelectCase(rec)}>
                    回看盘面
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => openEditor(rec)}>
                    {isEditing ? '收起编辑' : '编辑备注/应验'}
                  </button>
                  {isConfirmDel ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          void onDeleteCase(rec.id);
                        }}
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setEditingId(null);
                        setConfirmDeleteId(rec.id);
                      }}
                    >
                      删除
                    </button>
                  )}
                </div>

                {isEditing && (
                  <div className="case-editor">
                    <div className="verify-pills">
                      {(['pending', 'verified', 'unverified'] as VerificationStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`verify-pill${editVerify === st ? ' active' : ''}`}
                          onClick={() => setEditVerify(st)}
                        >
                          {VERIFICATION_LABEL[st]}
                        </button>
                      ))}
                    </div>
                    <textarea
                      placeholder="填写断语、复盘心得或应验情况……"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                    />
                    <div className="case-actions-group">
                      <button type="button" className="btn btn-sm btn-shake" onClick={() => void saveEdit(rec.id)}>
                        保存修改
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => setEditingId(null)}>
                        取消
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
