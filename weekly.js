(()=>{
  'use strict';
  document.querySelectorAll('.weekly-guide .quick').forEach(box=>{
    const buttons=[...box.querySelectorAll('button')];
    buttons.forEach((button,index)=>button.addEventListener('click',()=>{
      if(button.disabled)return;
      for(const b of buttons){b.disabled=true;b.setAttribute('aria-pressed',String(b===button));}
      box.querySelector('[role=status]').textContent=(index===Number(box.dataset.which)?'맞았습니다. ':'다시 살펴보세요. ')+box.dataset.reason;
    }));
  });
  const original=[{"번호": 1, "방향": 1, "층 높이(mm)": 0.2, "인필(%)": 20, "예상 시간(분)": 95, "본체(g)": 34, "서포터(g)": 4}, {"번호": 2, "방향": 2, "층 높이(mm)": 0.2, "인필(%)": 20, "예상 시간(분)": 88, "본체(g)": 34, "서포터(g)": 0}, {"번호": 3, "방향": 2, "층 높이(mm)": 0.1, "인필(%)": 20, "예상 시간(분)": 171, "본체(g)": 34, "서포터(g)": 0}, {"번호": 4, "방향": 2, "층 높이(mm)": 0.2, "인필(%)": 50, "예상 시간(분)": 109, "본체(g)": 45, "서포터(g)": 0}];
  for(const panel of document.querySelectorAll('.weekly-guide .compare')){
    let settings=original;
    const [first,second]=panel.querySelectorAll('select');
    const alert=panel.querySelector('[role=alert]');
    const status=panel.querySelector('[role=status]');
    const draw=()=>{
      const a=settings[first.value-1],b=settings[second.value-1];
      const t=document.createElement('table');
      let changed=[];
      for(const name of Object.keys(a)){
        const row=t.insertRow();
        if(a[name]!==b[name]&&name!=='번호'){
          row.className='diff';
          if(changed.length<3&&['방향','층 높이(mm)','인필(%)'].includes(name))changed.push(name);
        }
        [name,a[name],b[name]].forEach((value,j)=>{
          const tag=document.createElement(j===0||name==='번호'?'th':'td');
          tag.textContent=value;
          row.append(tag);
        });
      }
      panel.querySelector('.paired').replaceChildren(t);
      status.textContent=changed.length?'바뀐 조건 · '+changed.join(', ')+'. 강조된 행에서 예상 시간과 질량의 변화도 찾아보세요.':'같은 설정입니다. 한쪽에서 다른 번호를 고르세요.';
    };
    panel.querySelector('input').addEventListener('change',async e=>{
      const f=e.target.files[0];if(!f)return;
      try{
        if(f.size>50000)throw Error();
        const data=JSON.parse(await f.text());
        if(data['모형']!=='SB-2.stl'||data['단위']!=='mm'||JSON.stringify(data['설정'])!==JSON.stringify(original))throw Error();
        settings=data['설정'];draw();alert.textContent='SB-2 설정 네 가지를 읽었습니다.';
      }catch(_){alert.textContent='수업에서 받은 SB-2-settings.json을 선택하세요. 현재 표를 그대로 유지합니다.';}
    });
    first.addEventListener('change',draw);second.addEventListener('change',draw);draw();
  }
})();
