(function () {
  var $app = document.getElementById('app');
  var state = JSON.parse(JSON.stringify(window.ENKIDO_DATA));
  var assets = { logo: 'assets/logo.jpg', mark: 'assets/mark.png' };
  var snapshot = JSON.stringify(state);
  var edit = false, canEdit = false, dirty = false, saving = false;
  var status = '', focusPath = '';
  var PAGE = 12, filter = 'all', shown = PAGE;
  var CAT_IDS = ['conf', 'hum', 'biz', 'edu'];

  /* ---------- language (Arabic first) ---------- */
  var L = 'ar';
  try {
    var saved = localStorage.getItem('enkido-lang');
    if (saved === 'ar' || saved === 'en') L = saved;
  } catch (e) {}
  function other(lg) { return (lg || L) === 'ar' ? 'en' : 'ar'; }
  function applyLang() {
    document.documentElement.lang = L;
    document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';
  }
  var S = {
    en: {
      main: 'Main', about: 'About', initiatives: 'Initiatives', events: 'Events', page: 'Page',
      langBtn: 'العربية', langLabel: 'Switch to Arabic',
      editSite: 'Edit site', ctaAbout: 'About the team', ctaEvents: 'Activity log',
      volTeam: 'Volunteer team', typeHere: 'Type here',
      kPartner: 'Partner / supporting body', kGoal: 'Goal and achieved impact',
      all: 'All', more: 'Show more',
      showing: function (a, b) { return 'Showing ' + a + ' of ' + b; },
      noneCat: 'There are no activities in this category.',
      cat: { conf: 'Conferences and official meetings', hum: 'Humanitarian and awareness campaigns', biz: 'Bazaars and entrepreneurship', edu: 'Environment and education' },
      banner: 'Editing mode. You are editing the English text. Use the language button at the top to edit the Arabic text. Changes stay in this browser until you press Download site data and upload that file to the data folder on GitHub.',
      save: 'Download site data', discard: 'Discard changes',
      clickEdit: 'Click any text to change it.', unsaved: 'You have unsaved changes.',
      saving: 'Saving…', saved: 'File downloaded. Upload it to the data folder on GitHub to publish your changes.',
      conflict: 'A newer version was published, so this page is reloading. Make your change again after it loads.',
      noPerm: 'You do not have permission to save changes to this site.',
      rate: 'Saving too often. Wait a moment, then try again.',
      tooLarge: 'The page is too large to save. Remove or shrink the founder photo and try again.',
      failed: 'Saving failed. Try again in a moment.', noSave: 'Saving is not available in this view.',
      imgErr: 'Could not read that image. Try a JPG or PNG file.',
      lTitle: 'Title', lDesc: 'Description', lName: 'Name', lText: 'Text', lPartner: 'Partner / supporting body', lGoal: 'Goal and achieved impact',
      lValue: 'Value', lUnit: 'Unit (optional)', lLabel: 'Label', lNote: 'Note (optional)', lCats: 'Categories',
      lContact: 'Contact details', lPhoto: 'Founder photo', removePhoto: 'Remove photo',
      nameEn: 'Name (English)', nameAr: 'Name (Arabic)',
      delItem: 'Delete', delCard: 'Delete card', delSection: 'Delete section', delPage: 'Delete this page', confirmDel: 'Click again to delete',
      addStat: 'Add card', addPillar: 'Add pillar', addItem: 'Add partner', addInit: 'Add initiative', addAct: 'Add activity',
      addRow: 'Add row', addSection: 'Add section', addPage: '+ Page',
      founded: function (a, b) { return 'Founded in ' + a + ' by ' + b + '.'; },
      logoAlt: 'Enkido volunteer team logo', portraitOf: 'Portrait of ', filterLabel: 'Filter activities'
    },
    ar: {
      main: 'الرئيسية', about: 'من نحن', initiatives: 'المبادرات', events: 'الفعاليات', page: 'صفحة',
      langBtn: 'English', langLabel: 'التبديل إلى الإنجليزية',
      editSite: 'تعديل الموقع', ctaAbout: 'من نحن', ctaEvents: 'سجل الفعاليات',
      volTeam: 'فريق تطوعي', typeHere: 'اكتب هنا',
      kPartner: 'الجهة الشريكة / الداعمة', kGoal: 'الهدف والأثر المتحقق',
      all: 'الكل', more: 'عرض المزيد',
      showing: function (a, b) { return 'عرض ' + a + ' من ' + b; },
      noneCat: 'لا توجد نشاطات في هذه الفئة.',
      cat: { conf: 'مؤتمرات ولقاءات رسمية', hum: 'حملات إنسانية وتوعوية', biz: 'بازارات وريادة أعمال', edu: 'بيئة وتعليم' },
      banner: 'وضع التعديل. أنت تعدّل النص العربي. استخدم زر اللغة في الأعلى لتعديل النص الإنجليزي. تبقى التغييرات في هذا المتصفح إلى أن تضغط «تنزيل ملف البيانات» وترفع الملف إلى مجلد data في GitHub.',
      save: 'تنزيل ملف البيانات', discard: 'تجاهل التغييرات',
      clickEdit: 'اضغط على أي نص لتعديله.', unsaved: 'لديك تغييرات غير محفوظة.',
      saving: 'جارٍ الحفظ…', saved: 'تم تنزيل الملف. ارفعه إلى مجلد data في GitHub لنشر التغييرات.',
      conflict: 'نُشرت نسخة أحدث، لذلك يُعاد تحميل الصفحة. كرّر التعديل بعد التحميل.',
      noPerm: 'ليس لديك صلاحية حفظ التغييرات على هذا الموقع.',
      rate: 'الحفظ متكرر جدا. انتظر قليلا ثم حاول مرة أخرى.',
      tooLarge: 'الصفحة كبيرة جدا للحفظ. احذف صورة المؤسس أو صغّرها ثم حاول مرة أخرى.',
      failed: 'فشل الحفظ. حاول مرة أخرى بعد قليل.', noSave: 'الحفظ غير متاح في هذا العرض.',
      imgErr: 'تعذرت قراءة الصورة. جرّب ملف JPG أو PNG.',
      lTitle: 'العنوان', lDesc: 'النبذة التوضيحية', lName: 'الاسم', lText: 'النص', lPartner: 'الجهة الشريكة / الداعمة', lGoal: 'الهدف والأثر المتحقق',
      lValue: 'القيمة', lUnit: 'الوحدة (اختياري)', lLabel: 'العنوان', lNote: 'ملاحظة (اختياري)', lCats: 'الفئات',
      lContact: 'معلومات التواصل', lPhoto: 'صورة المؤسس', removePhoto: 'حذف الصورة',
      nameEn: 'الاسم (بالإنجليزية)', nameAr: 'الاسم (بالعربية)',
      delItem: 'حذف', delCard: 'حذف البطاقة', delSection: 'حذف القسم', delPage: 'حذف هذه الصفحة', confirmDel: 'اضغط مرة أخرى للحذف',
      addStat: 'إضافة بطاقة', addPillar: 'إضافة محور', addItem: 'إضافة جهة', addInit: 'إضافة مبادرة', addAct: 'إضافة نشاط',
      addRow: 'إضافة سطر', addSection: 'إضافة قسم', addPage: '+ صفحة',
      founded: function (a, b) { return 'تأسس عام ' + a + ' على يد ' + b + '.'; },
      logoAlt: 'شعار فريق انكيدو التطوعي', portraitOf: 'صورة ', filterLabel: 'تصفية النشاطات'
    }
  };
  function s(k) { return S[L][k]; }
  function num(n) { return String(n); }
  function bi() { return { en: '', ar: '' }; }
  function T(o, lg) {
    lg = lg || L;
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[lg] || o[other(lg)] || '';
  }

  /* ---------- icons ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    youth: 'M9 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M19 15V6 M15.5 9.5L19 6l3.5 3.5',
    heart: 'M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z',
    peace: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 3v18 M12 12l-6.4 6.4 M12 12l6.4 6.4',
    flag: 'M5 21V3 M5 4h13l-3 4.5 3 4.5H5',
    cap: 'M2 9l10-5 10 5-10 5z M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5 M22 9v6',
    cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    basket: 'M3 10h18l-1.7 9a1.5 1.5 0 0 1-1.5 1.2H6.2A1.5 1.5 0 0 1 4.7 19z M8 10l3-6 M16 10l-3-6',
    bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.2 1.1 2.2h5c0-1 .4-1.7 1.1-2.2A6 6 0 0 0 12 3z',
    tent: 'M2 20h20 M12 4L4 20 M12 4l8 16 M10 20l2-5 2 5',
    leaf: 'M20 4C10 4 4 9 4 16a4 4 0 0 0 4 4c7 0 12-6 12-16z M4 20c3-6 7-9 11-11',
    scales: 'M12 3v18 M6 21h12 M5 7h14 M5 7l-3 7a3 3 0 0 0 6 0z M19 7l-3 7a3 3 0 0 0 6 0z',
    sprout: 'M12 21v-9 M12 12C12 8 9 6 5 6c0 4 3 6 7 6 M12 14c0-3 2.5-5 7-5 0 3.5-2.5 5-7 5',
    gov: 'M3 9l9-5 9 5z M6 11v7 M10 11v7 M14 11v7 M18 11v7 M4 18h16 M3 21h18',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6 M16 4.2a3.5 3.5 0 0 1 0 6.6 M18.5 14.3c1.9.8 3 2.7 3 5.7',
    spark: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
    arrow: 'M5 12h14 M13 6l6 6-6 6'
  };
  function ico(k, cls) {
    var sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('viewBox', '0 0 24 24');
    sv.setAttribute('class', (cls || 'ic'));
    sv.setAttribute('aria-hidden', 'true');
    sv.setAttribute('focusable', 'false');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ICONS[k] || ICONS.spark);
    sv.appendChild(p);
    return sv;
  }

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    var a = attrs || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, state);
  }
  function set(path, val) {
    var ks = path.split('.'), last = ks.pop();
    ks.reduce(function (o, k) { return o[k]; }, state)[last] = val;
  }
  function biAt(path) {
    var o = get(path);
    if (!o || typeof o !== 'object') { o = bi(); set(path, o); }
    return o;
  }
  function uid() { return Math.random().toString(36).slice(2, 8); }
  function grow(el) { el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }
  function growAll() { document.querySelectorAll('textarea.ed').forEach(grow); }

  /* A translated text: plain text in view mode, an input or textarea in edit mode. */
  function F(tag, path, cls, o) {
    o = o || {};
    var lg = o.lang || L, ot = other(lg);
    if (!edit) {
      var val = T(get(path), lg);
      if (!String(val).trim()) return null;
      return h(tag, { class: (cls || '') + (o.multi ? ' pl' : ''), text: val });
    }
    var cur = biAt(path)[lg] || '';
    var hint = biAt(path)[ot] || '';
    var ctl = o.multi ? h('textarea', { rows: 1 }) : h('input', { type: 'text' });
    ctl.className = (cls ? cls + ' ' : '') + 'ed';
    ctl.value = cur;
    ctl.dir = 'auto';
    ctl.placeholder = hint || s('typeHere');
    ctl.setAttribute('aria-label', o.label || path);
    ctl.dataset.path = path;
    ctl.addEventListener('input', function () {
      biAt(path)[lg] = ctl.value;
      touch(path);
      if (o.multi) grow(ctl);
    });
    if (!o.label) return ctl;
    return h('label', { class: 'lab' }, h('span', { text: o.label }), ctl);
  }
  function touch(path) {
    dirty = true;
    setStatus(null);
    if (/^pages\.\d+\.label$/.test(path)) {
      state.pages.forEach(function (pg) {
        var a = document.querySelector('#nav a[data-id="' + pg.id + '"]');
        if (a) a.textContent = T(pg.label) || s('page');
      });
    }
  }
  function addBtn(label, fn) { return h('button', { type: 'button', class: 'add', onclick: fn, text: '+ ' + label }); }
  function delBtn(label, fn) {
    var armed = false, t = null;
    var b = h('button', { type: 'button', class: 'del', text: label });
    b.addEventListener('click', function () {
      if (armed) { clearTimeout(t); fn(); return; }
      armed = true; b.textContent = s('confirmDel');
      t = setTimeout(function () { armed = false; b.textContent = label; }, 3500);
    });
    return b;
  }
  function focusAdd(path) { focusPath = path; dirty = true; render(); }

  /* ---------- tabs and routing ---------- */
  function allTabs() {
    return [
      { id: 'main', label: s('main') }, { id: 'about', label: s('about') },
      { id: 'initiatives', label: s('initiatives') }, { id: 'events', label: s('events') }
    ].concat(state.pages.map(function (pg) { return { id: pg.id, label: T(pg.label) || s('page') }; }));
  }
  function route() {
    var id = (location.hash || '#main').slice(1);
    return allTabs().some(function (t) { return t.id === id; }) ? id : 'main';
  }

  /* ---------- header, footer, bar ---------- */
  function header(id) {
    var o = other();
    var n1 = T(state.team.name), n2 = T(state.team.name, o);
    return h('header', { class: 'top' },
      h('div', { class: 'wrap top-in' },
        h('a', { class: 'brand', href: '#main' },
          h('img', { class: 'mk', src: assets.mark, alt: '' }),
          h('span', { class: 'bn', text: n1 || 'Enkido' }),
          n2 && n2 !== n1 ? h('span', { class: 'ba', text: n2 }) : null),
        h('nav', { class: 'nav', id: 'nav', 'aria-label': 'Pages' },
          allTabs().map(function (t) {
            return h('a', { href: '#' + t.id, 'data-id': t.id, 'aria-current': t.id === id ? 'page' : null, text: t.label });
          }),
          edit ? h('button', { type: 'button', class: 'navadd', onclick: addPage, text: s('addPage') }) : null),
        h('button', { type: 'button', class: 'btn ghost sm langbtn', id: 'lang', lang: o, 'aria-label': s('langLabel'), onclick: switchLang, text: s('langBtn') })));
  }
  function footer() {
    var t = state.team, o = other();
    var n1 = T(t.name), n2 = T(t.name, o);
    return h('footer', { class: 'foot' },
      h('div', { class: 'wrap foot-in' },
        h('div', { class: 'foot-brand' },
          h('img', { class: 'mk', src: assets.mark, alt: '' }),
          h('div', null,
            h('div', { class: 'foot-name', text: n1 + (n2 && n2 !== n1 ? '  ·  ' + n2 : '') }),
            h('div', { class: 'foot-sub', text: s('volTeam') + ' · ' + T(t.country) }))),
        h('div', null,
          h('p', { class: 'foot-note', text: s('founded')(T(t.since), T(t.founder)) }),
          edit ? h('div', { class: 'edgrid' }, F('p', 'footer.contact', 'foot-contact', { label: s('lContact') }))
               : (T(state.footer.contact) ? h('p', { class: 'foot-contact', text: T(state.footer.contact) }) : null))));
  }
  function bar() {
    if (!edit) return null;
    return h('div', { class: 'bar', role: 'region', 'aria-label': 'Editing' },
      h('div', { class: 'bar-in' },
        h('span', { class: 'st', id: 'st', role: 'status', text: statusText() }),
        h('button', { type: 'button', class: 'btn ghost sm', id: 'discard', onclick: discard, text: s('discard'), disabled: saving ? '' : null }),
        h('button', { type: 'button', class: 'btn solid sm', id: 'save', onclick: save, text: s('save'), disabled: saving ? '' : null })));
  }
  function statusText() {
    if (status) return s(status);
    return dirty ? s('unsaved') : s('clickEdit');
  }
  function setStatus(key) {
    status = key || '';
    var el = document.getElementById('st');
    if (el) el.textContent = statusText();
  }
  function secHead(path) {
    return h('div', { class: 'sec-top' },
      F('h2', path + '.title', 'h2'),
      F('p', path + '.intro', 'sec-intro', { multi: true }));
  }

  /* ---------- main ---------- */
  function statCard(st, i) {
    var base = 'main.stats.' + i + '.';
    if (edit) {
      return h('div', { class: 'stat edit' },
        F('div', base + 'value', '', { label: s('lValue') }),
        F('div', base + 'unit', '', { label: s('lUnit') }),
        F('div', base + 'label', '', { label: s('lLabel') }),
        F('div', base + 'note', '', { label: s('lNote') }),
        delBtn(s('delItem'), function () { state.main.stats.splice(i, 1); dirty = true; render(); }));
    }
    var v = T(st.value), numeric = /^\d+$/.test(v);
    return h('div', { class: 'stat' + (numeric ? '' : ' txt') },
      h('div', { class: 'sv', dir: 'auto' },
        h('span', { class: 'sn', text: v }),
        T(st.unit) ? h('span', { class: 'su', text: T(st.unit) }) : null),
      h('div', { class: 'sl', text: T(st.label) }),
      T(st.note) ? h('div', { class: 'sno', text: T(st.note) }) : null);
  }
  function pillarCard(p, i) {
    var base = 'vision.pillars.' + i + '.';
    return h('article', { class: 'pillar' },
      h('span', { class: 'pic' }, ico(p.icon)),
      F('h3', base + 'title', 'h3', edit ? { label: s('lTitle') } : {}),
      F('p', base + 'text', 'p', edit ? { multi: true, label: s('lText') } : { multi: true }),
      edit ? delBtn(s('delCard'), function () { state.vision.pillars.splice(i, 1); dirty = true; render(); }) : null);
  }
  function partnerGroup(g, gi) {
    var base = 'partners.groups.' + gi + '.';
    var items;
    if (edit) {
      items = h('div', { class: 'chips-edit' },
        g.items.map(function (it, k) {
          return h('div', { class: 'edgrid' },
            F('div', base + 'items.' + k, '', { label: s('lName') }),
            delBtn(s('delItem'), function () { g.items.splice(k, 1); dirty = true; render(); }));
        }),
        addBtn(s('addItem'), function () { g.items.push(bi()); focusAdd(base + 'items.' + (g.items.length - 1)); }));
    } else {
      items = h('ul', { class: 'chips' }, g.items.map(function (it) { return h('li', { class: 'chip', text: T(it) }); }));
    }
    return h('article', { class: 'pg' },
      h('span', { class: 'pic' }, ico(g.icon)),
      F('h3', base + 'title', 'h3', edit ? { label: s('lTitle') } : {}),
      F('p', base + 'text', 'p', edit ? { multi: true, label: s('lText') } : { multi: true }),
      items);
  }
  function mainView() {
    var m = state.main, o = other();
    var second = edit
      ? F('p', 'team.name', 'h1b', { lang: o, label: o === 'ar' ? s('nameAr') : s('nameEn') })
      : (T(state.team.name, o) && T(state.team.name, o) !== T(state.team.name) ? h('p', { class: 'h1b', text: T(state.team.name, o) }) : null);
    return [
      h('section', { class: 'hero on-blue' },
        h('span', { class: 'numeral', 'aria-hidden': 'true', text: T(state.team.since) }),
        h('div', { class: 'wrap hero-grid' },
          h('div', { class: 'hero-copy' },
            F('p', 'main.kicker', 'kicker'),
            F('h1', 'team.name', 'h1', edit ? { label: L === 'ar' ? s('nameAr') : s('nameEn') } : {}),
            second,
            F('p', 'main.text', 'lede', { multi: true }),
            h('div', { class: 'cta' },
              h('a', { class: 'btn white', href: '#about', text: s('ctaAbout') }),
              h('a', { class: 'btn line', href: '#events', text: s('ctaEvents') }))),
          h('div', { class: 'logo-panel' }, h('img', { src: assets.logo, alt: s('logoAlt') })))),
      h('section', { class: 'stats' },
        h('div', { class: 'wrap' },
          h('div', { class: 'stat-grid' }, m.stats.map(statCard)),
          edit ? addBtn(s('addStat'), function () {
            m.stats.push({ value: bi(), unit: bi(), label: bi(), note: bi() });
            focusAdd('main.stats.' + (m.stats.length - 1) + '.value');
          }) : null)),
      h('section', { class: 'sec' },
        h('div', { class: 'wrap' },
          secHead('vision'),
          h('div', { class: 'pillars' }, state.vision.pillars.map(pillarCard)),
          edit ? addBtn(s('addPillar'), function () {
            state.vision.pillars.push({ icon: 'spark', title: bi(), text: bi() });
            focusAdd('vision.pillars.' + (state.vision.pillars.length - 1) + '.title');
          }) : null)),
      h('section', { class: 'sec alt' },
        h('div', { class: 'wrap' },
          secHead('partners'),
          h('div', { class: 'partners' }, state.partners.groups.map(partnerGroup)))),
      !edit ? h('section', { class: 'sec' },
        h('div', { class: 'wrap go-grid' },
          goCard('initiatives', state.initiatives.items.length, T(state.initiatives.title)),
          goCard('events', state.activities.items.length, T(state.activities.title)))) : null
    ];
  }
  function goCard(id, n, title) {
    return h('a', { class: 'go', href: '#' + id },
      h('span', { class: 'go-n', text: num(n) }),
      h('span', { class: 'go-t', text: title }),
      ico('arrow', 'arr'));
  }

  /* ---------- about ---------- */
  function blocks(base, arr) {
    return [
      h('div', { class: 'blocks' },
        arr.map(function (b, i) {
          return h('section', { class: 'blk' },
            F('h2', base + '.' + i + '.title', 'h2s'),
            F('p', base + '.' + i + '.text', 'p', { multi: true }),
            edit ? delBtn(s('delSection'), function () { arr.splice(i, 1); dirty = true; render(); }) : null);
        })),
      edit ? addBtn(s('addSection'), function () {
        arr.push({ title: bi(), text: bi() });
        focusAdd(base + '.' + (arr.length - 1) + '.title');
      }) : null
    ];
  }
  function initials(name) {
    var w = String(name || '').trim().split(/\s+/).filter(Boolean);
    return ((w[0] || '')[0] || '') + ((w[1] || '')[0] || '');
  }
  function validPhoto(v) { return typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(v); }
  function idCard() {
    var a = state.about;
    return h('section', { class: 'idwrap' },
      h('div', { class: 'idhead' }, F('h2', 'about.cardTitle', 'idt')),
      h('dl', { class: 'idcard' },
        a.card.map(function (r, i) {
          var b = 'about.card.' + i + '.';
          if (edit) {
            return h('div', { class: 'idrow edit' },
              F('div', b + 'label', '', { label: s('lLabel') }),
              F('div', b + 'value', '', { label: s('lValue') }),
              delBtn(s('delItem'), function () { a.card.splice(i, 1); dirty = true; render(); }));
          }
          return h('div', { class: 'idrow' },
            h('dt', { text: T(r.label) }),
            h('dd', { text: T(r.value) }));
        })),
      edit ? h('div', { style: 'padding:0 1.2rem 1.2rem' }, addBtn(s('addRow'), function () {
        a.card.push({ label: bi(), value: bi() });
        focusAdd('about.card.' + (a.card.length - 1) + '.label');
      })) : null);
  }
  function aboutView() {
    var a = state.about, fn = T(state.team.founder);
    var photo = validPhoto(a.photo)
      ? h('img', { class: 'fphoto', src: a.photo, alt: s('portraitOf') + fn })
      : h('div', { class: 'avatar', 'aria-hidden': 'true', text: initials(T(state.team.founder, 'en') || fn).toUpperCase() });
    var fc = h('aside', { class: 'founder on-blue' },
      photo,
      edit ? h('div', { class: 'upl' },
        h('label', { class: 'lab' }, h('span', { text: s('lPhoto') }), h('input', { type: 'file', accept: 'image/*', id: 'photo', onchange: onPhoto })),
        validPhoto(a.photo) ? h('button', { type: 'button', class: 'del', onclick: function () { a.photo = ''; dirty = true; render(); }, text: s('removePhoto') }) : null) : null,
      h('div', { class: 'fname' }, F('span', 'team.founder', 'fname-i')),
      F('p', 'about.founderRole', 'frole'),
      F('p', 'about.founderText', 'ftext', { multi: true }));
    return h('div', { class: 'wrap sec' },
      h('div', { class: 'about-grid' },
        h('div', { class: 'blk' },
          F('h1', 'about.title', 'h2'),
          F('p', 'about.intro', 'intro', { multi: true }),
          idCard(),
          blocks('about.blocks', a.blocks)),
        fc));
  }
  function onPhoto(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    toSquare(f, 480).then(function (url) { state.about.photo = url; dirty = true; render(); })
      .catch(function () { setStatus('imgErr'); });
  }
  function toSquare(file, size) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var sq = Math.min(im.width, im.height), c = document.createElement('canvas');
          c.width = c.height = size;
          c.getContext('2d').drawImage(im, (im.width - sq) / 2, (im.height - sq) / 2, sq, sq, 0, 0, size, size);
          res(c.toDataURL('image/jpeg', 0.85));
        } catch (e) { rej(e); } finally { URL.revokeObjectURL(u); }
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('image')); };
      im.src = u;
    });
  }

  /* ---------- initiatives ---------- */
  function initCard(it, i) {
    var base = 'initiatives.items.' + i + '.';
    if (edit) {
      return h('article', { class: 'init' },
        h('div', { class: 'init-top' }, h('span', { class: 'pic' }, ico(it.icon)), h('span', { class: 'no', text: num(i + 1) })),
        h('div', { class: 'edgrid' },
          F('div', base + 'name', 'h3', { label: s('lName') }),
          F('div', base + 'partner', '', { label: s('lPartner') }),
          F('div', base + 'goal', 'p', { multi: true, label: s('lGoal') })),
        delBtn(s('delCard'), function () { state.initiatives.items.splice(i, 1); dirty = true; render(); }));
    }
    return h('article', { class: 'init' },
      h('div', { class: 'init-top' }, h('span', { class: 'pic' }, ico(it.icon)), h('span', { class: 'no', text: num(i + 1) })),
      h('h3', { class: 'h3', text: T(it.name) }),
      h('dl', { class: 'kv' },
        h('div', null, h('dt', { text: s('kPartner') }), h('dd', { text: T(it.partner) })),
        h('div', null, h('dt', { text: s('kGoal') }), h('dd', { text: T(it.goal) }))));
  }
  function initiativesView() {
    var items = state.initiatives.items;
    return h('div', { class: 'wrap sec' },
      secHead('initiatives'),
      h('div', { class: 'inits' }, items.map(initCard)),
      edit ? addBtn(s('addInit'), function () {
        items.push({ icon: 'spark', name: bi(), partner: bi(), goal: bi() });
        focusAdd('initiatives.items.' + (items.length - 1) + '.name');
      }) : null);
  }

  /* ---------- activities ---------- */
  function catLabel(id) { return S[L].cat[id] || id; }
  function actCard(a, i) {
    var base = 'activities.items.' + i + '.';
    if (edit) {
      return h('article', { class: 'act' },
        h('div', { class: 'act-top' }, h('span', { class: 'no', text: num(i + 1) })),
        h('div', { class: 'edgrid' },
          F('div', base + 'title', 'h3', { label: s('lTitle') }),
          F('div', base + 'text', 'p', { multi: true, label: s('lDesc') }),
          h('fieldset', { class: 'cats' },
            h('legend', { text: s('lCats') }),
            CAT_IDS.map(function (c) {
              var on = (a.cats || []).indexOf(c) >= 0;
              return h('label', { class: 'cb' },
                h('input', { type: 'checkbox', checked: on ? '' : null, onchange: function (e) {
                  var cs = a.cats || (a.cats = []), k = cs.indexOf(c);
                  if (e.target.checked && k < 0) cs.push(c);
                  if (!e.target.checked && k >= 0) cs.splice(k, 1);
                  dirty = true; setStatus(null);
                } }),
                h('span', { text: catLabel(c) }));
            }))),
        delBtn(s('delCard'), function () { state.activities.items.splice(i, 1); dirty = true; render(); }));
    }
    return h('article', { class: 'act' },
      h('div', { class: 'act-top' },
        h('span', { class: 'no', text: num(i + 1) }),
        h('span', { class: 'tags' }, (a.cats || []).map(function (c) { return h('span', { class: 'tag', text: catLabel(c) }); }))),
      h('h3', { class: 'h3 h3s', text: T(a.title) }),
      h('p', { class: 'p', text: T(a.text) }));
  }
  function eventsView() {
    var items = state.activities.items;
    var all = items.map(function (a, i) { return { a: a, i: i }; });
    if (edit) {
      return h('div', { class: 'wrap sec' },
        secHead('activities'),
        h('div', { class: 'acts' }, all.map(function (x) { return actCard(x.a, x.i); })),
        addBtn(s('addAct'), function () {
          items.push({ id: 'a' + uid(), cats: [], title: bi(), text: bi() });
          focusAdd('activities.items.' + (items.length - 1) + '.title');
        }));
    }
    var list = filter === 'all' ? all : all.filter(function (x) { return (x.a.cats || []).indexOf(filter) >= 0; });
    var vis = list.slice(0, shown);
    function chip(id, label, n) {
      return h('button', { type: 'button', class: 'fbtn', 'aria-pressed': filter === id ? 'true' : 'false', onclick: function () { filter = id; shown = PAGE; render(); } },
        label, h('span', { class: 'fc', text: num(n) }));
    }
    var chips = [chip('all', s('all'), all.length)].concat(CAT_IDS.map(function (c) {
      return chip(c, catLabel(c), all.filter(function (x) { return (x.a.cats || []).indexOf(c) >= 0; }).length);
    }));
    return h('div', { class: 'wrap sec' },
      secHead('activities'),
      h('div', { class: 'fbar', role: 'group', 'aria-label': s('filterLabel') }, chips),
      vis.length ? h('div', { class: 'acts' }, vis.map(function (x) { return actCard(x.a, x.i); }))
                 : h('p', { class: 'none', text: s('noneCat') }),
      list.length > PAGE ? h('div', { class: 'morebox' },
        h('p', { class: 'cnt', text: s('showing')(num(vis.length), num(list.length)) }),
        vis.length < list.length ? h('button', { type: 'button', class: 'btn ghost', id: 'more', onclick: function () { shown += PAGE; render(); }, text: s('more') }) : null) : null);
  }

  /* ---------- custom pages ---------- */
  function pageView(i) {
    var pg = state.pages[i];
    return h('div', { class: 'wrap sec' },
      F('h1', 'pages.' + i + '.label', 'h2'),
      blocks('pages.' + i + '.blocks', pg.blocks),
      edit ? delBtn(s('delPage'), function () { state.pages.splice(i, 1); dirty = true; location.hash = 'main'; render(); }) : null);
  }
  function view(id) {
    if (id === 'main') return mainView();
    if (id === 'about') return aboutView();
    if (id === 'initiatives') return initiativesView();
    if (id === 'events') return eventsView();
    for (var i = 0; i < state.pages.length; i++) if (state.pages[i].id === id) return pageView(i);
    return mainView();
  }

  /* ---------- actions ---------- */
  function switchLang() {
    L = other();
    try { localStorage.setItem('enkido-lang', L); } catch (e) {}
    render();
  }
  function addPage() {
    var pg = {
      id: 'p' + uid(),
      label: { en: 'New page', ar: 'صفحة جديدة' },
      blocks: [{ title: { en: 'Heading', ar: 'عنوان' }, text: { en: 'Write something here.', ar: 'اكتب شيئا هنا.' } }]
    };
    state.pages.push(pg);
    dirty = true;
    location.hash = pg.id;
  }
  function toggleEdit() { edit = true; setStatus(null); render(); }
  function discard() {
    state = JSON.parse(snapshot);
    dirty = false; edit = false; status = '';
    render();
  }

  function save() {
    var body = '/* Enkido site data. Edit this file on GitHub, or open the site with #edit at the end of the address, change the texts, then download a new copy. */\n' +
      'window.ENKIDO_DATA = ' + JSON.stringify(state, null, 2) + ';\n';
    try {
      var url = URL.createObjectURL(new Blob([body], { type: 'text/javascript' }));
      var a = document.createElement('a');
      a.href = url; a.download = 'site.js';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      snapshot = JSON.stringify(state);
      dirty = false; setStatus('saved');
    } catch (e) { setStatus('failed'); }
  }

  /* ---------- render ---------- */
  function render(top) {
    var y = window.scrollY, id = route();
    applyLang();
    $app.replaceChildren.apply($app, [
      header(id),
      edit ? h('div', { class: 'banner' }, h('div', { class: 'wrap', text: s('banner') })) : null,
      h('main', { id: 'view', class: edit ? 'editing' : '' }, view(id)),
      footer(),
      canEdit && !edit ? h('button', { type: 'button', class: 'btn solid editfab', id: 'edit', onclick: toggleEdit, text: s('editSite') }) : null,
      bar()
    ].filter(Boolean));
    requestAnimationFrame(function () {
      growAll();
      if (focusPath) {
        var el = document.querySelector('[data-path="' + focusPath + '"]');
        focusPath = '';
        if (el) { el.focus(); return; }
      }
      window.scrollTo(0, top ? 0 : y);
    });
  }
  window.addEventListener('hashchange', function () { render(true); });
  window.addEventListener('resize', growAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(growAll);

  render(true);

  /* Edit mode is hidden from visitors. Open the site with #edit at the end of the address to show the Edit button.
     Changes stay in the browser until the downloaded data file is uploaded to GitHub. */
  if (/(^|#)edit$/.test(location.hash || '')) { canEdit = true; render(); }
})();
