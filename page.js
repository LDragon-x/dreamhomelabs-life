window.renderPage = ({root, lang, t}) => {
  const KEY = 'dreamhomelabs.life.v1';
  const kind = {
    idea: t('Idea', '想法', 'Idee', 'アイデア'),
    task: t('Task', '待办', 'Aufgabe', 'やること'),
    lead: t('Research lead', '研究线索', 'Forschungsidee', '研究の手がかり')
  };
  const views = {
    today: t('Today', '今天', 'Heute', '今日'),
    all: t('All', '全部', 'Alle', 'すべて'),
    done: t('Completed', '已完成', 'Erledigt', '完了')
  };
  const add = t('Add entry', '记一笔', 'Eintrag hinzufügen', '書き留める');
  const edit = t('Edit', '编辑', 'Bearbeiten', '編集');
  const remove = t('Delete', '删除', 'Löschen', '削除');
  const dateLabel = t('Date (optional)', '日期（可选）', 'Datum (optional)', '日付（任意）');
  const now = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  };
  const fmt = new Intl.DateTimeFormat(lang, {dateStyle:'medium'});
  const pretty = str => fmt.format(new Date(str + 'T12:00:00'));
  const current = t('Today includes open entries due today, overdue items, and undated notes added today.',
    '这里显示今天到期、已逾期，以及今天新记但没设日期的未完成事项。',
    'Hier stehen offene Einträge für heute, Überfälliges und heutige Notizen ohne Datum.',
    '今日が期限のもの、期限を過ぎたもの、今日追加した日付なしのメモのうち、未完了の項目を表示します。');

  root.innerHTML = `
    <style>
      .life{display:grid;grid-template-columns:minmax(0, 5fr) minmax(0, 6fr);align-items:start;gap:clamp(24px,4vw,65px);margin:2.25rem 0}
      .life>*{min-width:0}
      .life label{display:grid;gap:.42rem;font-size:.94rem}
      .life :is(input,textarea,select){min-width:0;max-width:100%;font-size:1rem}
      .life :is(textarea,select,input:not([type=checkbox])){display:block;width:100%}
      .life textarea{resize:vertical;min-height:6.5rem;line-height:1.5}
      .life .lf-dia{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
      .life .lf-views{display:flex;flex-wrap:wrap;gap:0 clamp(12px,1.7vw,28px);border-bottom:1px solid var(--line)}
      .life .lf-views button{font-size:1rem;padding:12px 0;border-bottom:2px solid transparent;color:var(--muted);font-weight:550}
      .life .lf-views button[aria-pressed=true]{color:var(--mint);border-color:var(--mint)}
      .life .lf-views button:hover,.life .lf-actions button:hover{color:var(--mint)}
      .life .lf-views span{font-size:.86rem;margin-inline-start:.42em;font-variant-numeric:tabular-nums}
      .life .lf-item{padding:1.15rem 0 .75rem;border-bottom:1px solid var(--line);display:grid;grid-template-columns:2rem minmax(0,1fr);gap:.55rem}
      .life .lf-item input[type=checkbox]{appearance:auto;margin:0;width:1.3rem;height:1.3rem;min-height:0;padding:0;accent-color:var(--mint);cursor:pointer}
      .life .lf-check{display:grid;place-items:center;width:2.75rem;height:2.75rem;margin:-.6rem 0 0 -.55rem;cursor:pointer}
      .life .lf-name{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;font-size:1.09rem;color:var(--ink)}
      .life .lf-checked .lf-name{color:var(--muted);text-decoration:line-through}
      .life .lf-info{font-size:.9rem;line-height:1.45;color:var(--muted);margin-top:.38rem;display:flex;gap:.4rem 1rem;flex-wrap:wrap}
      .life .lf-type{color:var(--mint)}
      .life .lf-late,.lf-warning{color:var(--accent)}
      .life .lf-source{font-size:.95rem;overflow-wrap:anywhere;display:block;margin-top:.4rem;color:var(--muted)}
      .life a.lf-source{text-decoration:underline;text-underline-offset:.2em}
      .life .lf-actions{display:flex;gap:1.25rem;color:var(--muted)}
      .life .lf-actions button{font-size:.93rem;min-height:42px}
      .life .lf-blank{padding:2.25rem 0;text-wrap:pretty}
      .life .lf-hint{margin:1rem 0 0;font-size:.92rem}
      .life .lf-hint:empty,.lf-warning:empty,.lf-message:empty{display:none}
      .lf-message{color:var(--mint);font-size:1rem;overflow-wrap:anywhere}
      .lf-warning{font-size:.95rem;margin-top:.9rem}
      .lf-backup{border-top:1px solid var(--line);padding-top:1.6rem}
      .lf-backup p{max-width:52rem;font-size:.97rem}
      .lf-backup .row{margin-top:1rem}
      .life .lf-undo{margin-top:.8rem;color:var(--mint);font-size:.94rem;min-height:40px}
      @media (max-width:900px){.life{grid-template-columns:minmax(0,1fr)}}
      @media (max-width:480px){.life .lf-dia{grid-template-columns:1fr}.life .lf-views button{font-size:.92rem}}
    </style>
    <div class="eyebrow">${t('Personal space','个人空间','Persönlicher Bereich','自分のスペース')}</div>
    <h1>${t('Life assistant','生活助手','Alltagsassistent','暮らしのアシスタント')}</h1>
    <p class="lede">${t('Keep an idea, plan a task, or save a question for your next experiment.',
      '记下一个想法，安排一件小事，或给下次实验留个问题。',
      'Halte Einfälle fest, plane Aufgaben oder notiere eine Frage fürs nächste Experiment.',
      'ふと思いついたことも、今日の用事も、次の実験で確かめたい問いも、ここに。')}</p>
    <p class="lf-warning" role="alert"></p>
    <div class="life">
      <form class="panel stack" autocomplete="off">
        <label>${t('What’s on your mind?', '想记点什么？', 'Was möchtest du festhalten?', '何を覚えておきたいですか？')}
          <textarea id="lf-text" maxlength="3000" required rows="4" placeholder="${t('Compare the two runs that gave different answers', '对比两次答案不同的实验记录', 'Die beiden Versuche mit unterschiedlichen Ergebnissen vergleichen', '答えが違った2回の実験を比べる')}"></textarea>
        </label>
        <div class="lf-dia">
          <label>${t('Type','类别','Kategorie','種類')}
            <select id="lf-kind">${Object.entries(kind).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>
          </label>
          <label>${dateLabel}<input id="lf-date" type="date" min="0001-01-01" max="9999-12-31"></label>
        </div>
        <label>${t('Source or link (optional)', '来源或链接（可选）', 'Quelle oder Link (optional)', '出典・リンク（任意）')}
          <input type="text" id="lf-source" maxlength="1024" placeholder="${t('Lab notes, a conversation, or a URL', '实验笔记、一次聊天或网址', 'Labornotizen, Gespräch oder URL', '実験ノート、会話、URLなど')}">
        </label>
        <div class="row"><button type="submit" class="primary">${add}</button>
        <button type="button" id="lf-cancel" class="secondary" hidden>${t('Cancel','取消','Abbrechen','キャンセル')}</button></div>
        <div class="lf-message" role="status"></div>
      </form>
      <div>
        <div class="lf-views" role="group" aria-label="${t('Show entries','查看记录','Einträge anzeigen','表示する項目')}"></div>
        <p class="lf-hint"></p>
        <div id="lf-list"></div>
        <button type="button" class="lf-undo link" hidden>${t('Undo deletion', '撤销删除', 'Löschen rückgängig machen', '削除を取り消す')}</button>
      </div>
    </div>
    <div class="lf-backup">
      <h3>${t('Privacy and backups','隐私与备份','Datenschutz und Sicherung','プライバシーとバックアップ')}</h3>
      <p>${t('Entries stay in this browser. Anyone using the same browser profile can read them. Export a backup before clearing site data or switching devices. Restoring only adds missing entries.',
        '记录只保存在这个浏览器里，使用同一浏览器配置的人也能看到。清理网站数据或换设备前，请先导出备份。恢复时只添加缺失记录，已有内容保持不变。',
        'Deine Einträge bleiben in diesem Browser. Personen mit demselben Browserprofil können sie lesen. Sichere sie vor einem Gerätewechsel oder dem Löschen von Websitedaten. Beim Wiederherstellen kommen nur fehlende Einträge hinzu.',
        '記録はこのブラウザだけに保存されます。同じブラウザプロファイルを使う人も閲覧できます。サイトデータの消去や機種変更の前にバックアップを取ってください。復元時は未登録の項目だけを追加します。')}</p>
      <div class="row">
        <button class="secondary" id="lf-export">${t('Export JSON','导出 JSON','JSON exportieren','JSON を書き出す')}</button>
        <button class="secondary" id="lf-import">${t('Restore JSON','恢复 JSON 备份','JSON wiederherstellen','JSON から復元')}</button>
        <input type="file" id="lf-file" accept=".json,application/json" hidden>
      </div>
      <div class="lf-message" role="status"></div>
    </div>`;
  const $ = s => root.querySelector(s);
  const form = $('.life form'), field = $('#lf-text'), type = $('#lf-kind'), date = $('#lf-date');
  const source = $('#lf-source'), submit = $('.life [type=submit]'), undo = $('.lf-undo');
  const message = $('.life .lf-message'), backup = $('.lf-backup .lf-message');
  const warning = $('.lf-warning'), picker = $('#lf-file'), tabs = $('.lf-views'), list = $('#lf-list');
  const trash = [];
  let items = [], editing = null, filter = 'all', snapshot = null, volatile = false;
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    return el;
  }
  const validDate = d => typeof d === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d)
    && d >= '0001-01-01' && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  function decode(raw) {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.entries) || data.entries.length > 10000) throw Error();
    return data.entries.map(({id, text, category, source, date, created, done})=>{
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)
        || typeof text !== 'string' || !text.trim() || text.length>3000
        || typeof source !== 'string' || source.length>1024 || typeof done !== 'boolean'
        || typeof category !== 'string' || !Object.hasOwn(kind, category)
        || (date !== '' && !validDate(date)) || !validDate(created)) throw Error();
      return {id, text, category, source, date, created, done};
    });
  }
  const encode = entries => JSON.stringify({version:1, entries});
  const temporary = t('Local storage is unavailable. Export changes before leaving this page.',
    '本地存储不可用，离开此页前请导出记录。', 'Lokaler Speicher nicht verfügbar. Änderungen vor dem Verlassen exportieren.',
    'ブラウザに保存できません。ページを離れる前に書き出してください。');
  try {
    snapshot = localStorage.getItem(KEY);
    if (snapshot !== null) items = decode(snapshot);
  } catch {
    volatile = true;
    warning.textContent = temporary;
  }
  function save(next) {
    const raw = encode(next);
    try {
      if (next.length > 10000 || new Blob([raw]).size > 8 * 1024 * 1024) throw Error();
      if (!volatile) {
        if (localStorage.getItem(KEY) !== snapshot) {
          warning.textContent = t('Entries changed in another tab. Reload before editing.',
            '另一个标签页更新了记录，请刷新后再操作。','Änderungen in einem anderen Tab. Bitte zuerst neu laden.',
            '別のタブで記録が変更されました。再読み込みしてください。');
          return false;
        }
        localStorage.setItem(KEY,raw);
        snapshot = raw;
        warning.textContent = '';
      }
    } catch {
      warning.textContent = t('Could not save. Check browser storage and the size of your backup.',
        '未能保存，请检查浏览器存储空间和备份大小。','Speichern fehlgeschlagen. Prüfe den Speicherplatz und die Dateigröße.',
        '保存できませんでした。空き容量とファイルサイズを確認してください。');
      return false;
    }
    items = next;
    return true;
  }
  function reset() {
    form.reset();
    field.setCustomValidity('');
    editing = null;
    submit.textContent = add;
    $('#lf-cancel').hidden = true;
    message.textContent = '';
  }
  function startEdit(item) {
    editing = item.id;
    field.value = item.text;
    type.value = item.category;
    date.value = item.date;
    source.value = item.source;
    submit.textContent = t('Save changes','保存修改','Änderungen speichern','変更を保存');
    $('#lf-cancel').hidden = false;
    message.textContent = '';
    field.setCustomValidity('');
    field.focus();
  }
  const forToday = item => !item.done && (item.date ? item.date <= now() : item.created === now());
  const visible = item => filter === 'all' || (filter === 'today' ? forToday(item) : item.done);
  function line(item) {
    const entry = node('article','', 'lf-item' + (item.done ? ' lf-checked' : ''));
    const tick = document.createElement('input');
    tick.type = 'checkbox';
    tick.checked = item.done;
    tick.setAttribute('aria-label', views.done + ' · ' + item.text.slice(0,90));
    tick.onchange = () => {
      if (save(items.map(r=>r.id === item.id ? {...r, done:tick.checked} : r))) render();
      else tick.checked = item.done;
    };
    const label = node('label','','lf-check');
    label.append(tick);
    const body = node('div','');
    const meta = node('div','','lf-info');
    meta.append(node('span',kind[item.category],'lf-type'));
    if (item.date) {
      const overdue = !item.done && item.date < now();
      const time = node('time', (overdue ? t('Overdue','逾期','Überfällig','期限超過')+' · ' : '')+pretty(item.date),overdue?'lf-late':'');
      time.dateTime = item.date;
      meta.append(time);
    }
    body.append(node('div',item.text,'lf-name'),meta);
    if (item.source) {
      let el = node('span',item.source,'lf-source');
      try {
        const url = new URL(item.source);
        if (['https:','http:'].includes(url.protocol) && !url.username && !url.password) {
          el = node('a',item.source,'lf-source');
          el.href = url.href;
          el.target = '_blank';
          el.rel = 'noreferrer noopener';
        }
      } catch { /* Free-form source. */ }
      body.append(el);
    }
    const actions = node('div','','lf-actions');
    const change = node('button',edit), del = node('button',remove);
    change.onclick = () => startEdit(item);
    del.onclick = () => {
      const index = items.indexOf(item);
      if (!save(items.filter(r=>r.id!==item.id))) return;
      trash.push({index,item});
      if (editing === item.id) reset();
      render();
    };
    actions.append(change, del);
    body.append(actions);
    entry.append(label,body);
    return entry;
  }
  const filters = Object.entries(views).map(([id,title])=>{
    const button = node('button',title), counter = node('span','');
    button.append(counter);
    button.onclick = () => { filter = id; render(); };
    tabs.append(button);
    return {id,button,counter};
  });
  function render() {
    const counts = {all:items.length, today:items.filter(forToday).length, done:items.filter(i=>i.done).length};
    for (const {id,button,counter} of filters) {
      counter.textContent = counts[id];
      button.setAttribute('aria-pressed',String(id===filter));
    }
    $('.lf-hint').textContent = filter==='today' ? current : '';
    const rows = items.filter(visible);
    list.replaceChildren();
    if (!rows.length) {
      const empty = {
        all:t('Your first entry will appear here.', '记下的第一条内容会出现在这里。', 'Hier erscheint dein erster Eintrag.', '最初の記録がここに表示されます。'),
        today:t('Nothing left for today.', '今天没有待处理的记录。', 'Für heute ist alles erledigt.', '今日の予定は残っていません。'),
        done:t('Check an entry to mark it complete.', '在记录前打勾，就能在这里回顾。','Hake einen Eintrag ab, um ihn hier zu sehen.', 'チェックを入れた項目がここに表示されます。')
      };
      list.append(node('p',empty[filter],'lf-blank'));
    }
    let shown = 0;
    const more = node('button',t('Show more','显示更多','Mehr anzeigen','さらに表示'),'secondary');
    const append = () => {
      more.remove();
      for (const item of rows.slice(shown,shown+60)) list.append(line(item));
      shown += 60;
      if (shown<rows.length) list.append(more);
    };
    more.onclick = append;
    append();
    undo.hidden = !trash.length;
  }
  undo.onclick = () => {
    const {item,index} = trash[trash.length-1];
    const next = items.slice();
    if (!next.some(r=>r.id===item.id)) next.splice(index,0,item);
    if (!save(next)) return;
    trash.pop();
    if (!visible(item)) filter = 'all';
    render();
  };
  $('#lf-cancel').onclick = reset;
  field.oninput = () => { field.setCustomValidity(''); message.textContent = ''; };
  form.onsubmit = e => {
    e.preventDefault();
    if (!field.value.trim()) {
      field.setCustomValidity(t('Add some text first.', '先写点内容吧。', 'Bitte etwas eingeben.', '内容を入力してください。'));
      field.reportValidity();
      return;
    }
    const prior = items.find(i=>i.id===editing);
    const item = {
      id:prior?.id || (globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2)),
      date:date.value, text:field.value.trim(), category:type.value, source:source.value.trim(),
      created:prior?.created || now(), done:prior?.done || false
    };
    if (!save(prior ? items.map(r=>r.id===editing ? item : r) : [item,...items])) return;
    if (!visible(item)) filter='all';
    reset();
    render();
    message.textContent = volatile ? temporary : t('Saved on this device.', '已保存在本机。', 'Auf diesem Gerät gespeichert.', 'この端末に保存しました。');
  };
  $('#lf-export').onclick = () => {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([encode(items)],{type:'application/json'}));
    a.href = url;
    a.download = 'dream-home-life-'+now()+'.json';
    root.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  $('#lf-import').onclick = () => picker.click();
  picker.onchange = async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    backup.textContent = '';
    try {
      if (file.size > 8 * 1024 * 1024) throw Error();
      const entries = decode(await file.text());
      const known = new Set(items.map(i=>i.id));
      const fresh = entries.filter(i=>{
        if (known.has(i.id)) return false;
        known.add(i.id);
        return true;
      });
      if (fresh.length && !save([...fresh,...items])) return;
      filter = 'all';
      render();
      backup.textContent = t('Entries added', '新增记录', 'Hinzugefügte Einträge', '追加件数') + ' · ' + fresh.length;
    } catch {
      backup.textContent = t('Choose a valid Life assistant JSON backup up to 8 MB.',
        '请选择有效的生活助手 JSON 备份，最大 8 MB。','Wähle eine gültige JSON-Sicherung des Alltagsassistenten bis 8 MB.',
        '8 MB 以下の有効な「暮らしのアシスタント」の JSON バックアップを選択してください。');
    }
  };
  render();
};
