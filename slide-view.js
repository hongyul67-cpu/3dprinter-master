/* 수업 중 선택한 그림과 수치만 장별 활동지와 설명 장 사이에 전달한다. */
(() => {
  const query = new URLSearchParams(location.search);
  const choices = ['orient','infill','g','gap','defect'];
  const fields = ['layerRange','hIn','lIn'];
  const slides = document.getElementById('slides');
  if (!slides) return;
  for (const name of choices) {
    const selected = query.get('view-'+name);
    if (!selected) continue;
    const btn = [...slides.querySelectorAll('button[data-'+name+']')].find(b=>b.dataset[name]===selected);
    if (btn) btn.click();
  }
  for (const id of fields) {
    const el=document.getElementById(id), value=query.get('view-'+id);
    if (!el || !value || !/^\d+(\.\d+)?$/.test(value)) continue;
    if (el.tagName==='SELECT' && ![...el.options].some(x=>x.value===value)) continue;
    if (el.min && +value < +el.min || el.max && +value > +el.max) continue;
    el.value=value;
    el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
  }
  function keep(event) {
    const a=event.target.closest('.slide-activity-nav a[href],#slide-activity-record a[href]');
    if (!a) return;
    const url=new URL(a.href);
    if (url.pathname!==location.pathname || !url.searchParams.has('source-slide')) return;
    for (const name of choices) {
      const btn=slides.querySelector('button[data-'+name+'][aria-pressed="true"]');
      const value=btn?.dataset[name]||query.get('view-'+name);
      if (value) url.searchParams.set('view-'+name,value);
    }
    for (const id of fields) {
      const el=slides.querySelector('#'+id);
      const value=el?.value||query.get('view-'+id);
      if (value) url.searchParams.set('view-'+id,value);
    }
    a.href=url.href;
  }
  for (const type of ['click','auxclick','contextmenu']) document.addEventListener(type,keep,true);
})();
