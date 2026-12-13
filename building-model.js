/* Five original, registered renders let the building separate into its real assemblies. */
(() => {
  const names = ['site', 'workfloor', 'screen', 'studio', 'roof'];
  const width = 1200, height = 900;
  const states = {
    // Each entry moves an assembly in screen space and sets its opacity.
    facility:    [[0,0,1], [0,0,1], [0,0,1], [0,0,1], [0,0,1]],
    maintenance: [[0,0,1], [0,0,1], [0,0,.75], [0,-22,1], [44,-104,1]],
    manpower:    [[0,45,1], [0,45,1], [-37,67,.12], [22,-50,.90], [42,-105,.75]],
    cleaning:    [[0,48,1], [0,48,1], [78,87,.08], [-32,-39,.16], [-62,-106,.11]],
  };
  const targets = {
    maintenance: {part:4, x:-3.85,y:1.74,z:6.84, radius:1.65},
    manpower: {part:1, x:-2.65,y:-2.32,z:.48, radius:1.45},
    cleaning: {part:1, x:1.66,y:-2.73,z:.48, radius:.84},
  };
  function interpolate(a, b, progress) {
    return a.map((part, i) => part.map((value, j) => value + (b[i][j] - value) * progress));
  }
  function project(x, y, z) {
    return [600 + (x*.83761 + y*.54627)*50.633,
            450 + (x*.244 - y*.374 - (z-2.6)*.895)*50.633];
  }
  function serviceOutline(ctx, target, transform, strength) {
    if (!target || strength <= .01) return;
    const {x, y, z, radius:r} = target;
    const points = [[-r,-r*.6],[r,-r*.6],[r,r*.6],[-r,r*.6]]
      .map(([dx,dy]) => project(x+dx, y+dy, z));
    ctx.save();
    ctx.translate(transform[0],transform[1]);
    ctx.globalAlpha = strength * .95;
    ctx.lineWidth = 3;
    ctx.lineCap = 'square';
    ctx.strokeStyle = '#2174b0';
    // Open corners identify the actual maintenance plant, work bay or cleaning trolley.
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const a = points[(i+3)%4], b = points[(i+1)%4];
      ctx.beginPath();
      ctx.moveTo(p[0]+(a[0]-p[0])*.28,p[1]+(a[1]-p[1])*.28);
      ctx.lineTo(...p);
      ctx.lineTo(p[0]+(b[0]-p[0])*.28,p[1]+(b[1]-p[1])*.28);
      ctx.stroke();
    }
    ctx.restore();
  }
  function mount(host) {
    const poster = host.querySelector('.building-poster');
    const canvas = host.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!poster || !ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const getState = () => Object.hasOwn(states, host.dataset.state) ? host.dataset.state : 'facility';
    let selected = getState();
    let pose = states[selected];
    let startPose = pose;
    let transitionStart = null;
    let entranceStart = null;
    let frame = 0;
    let visible = true;
    let entranceShown = false;
    let layers;
    let ratio, scale, left, top;

    function paint(now) {
      frame = 0;
      if (!layers || !visible || !scale) return;
      let progress = 1, moving = false;
      if (transitionStart !== null) {
        progress = Math.max(0,Math.min((now-transitionStart)/760, 1));
        const ease = 1-Math.pow(1-progress,3);
        pose = interpolate(startPose, states[selected], ease);
        moving = progress < 1;
        if (!moving) { transitionStart = null; pose = states[selected]; }
      } else if (entranceStart !== null) {
        const t = Math.max(0,Math.min((now-entranceStart)/1450,1));
        const pulse = Math.sin(Math.PI*t)**2;
        pose = interpolate(states.facility,states.maintenance,pulse*.53);
        moving = t < 1;
        if (!moving) { entranceStart = null; pose = states.facility; }
      }
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(scale*ratio,0,0,scale*ratio,left*ratio,top*ratio);
      const target = targets[selected];
      for (let i=0;i<layers.length;i++) {
        const part=pose[i];
        ctx.globalAlpha = part[2];
        ctx.drawImage(layers[i],part[0],part[1],width,height);
        if (target?.part === i) serviceOutline(ctx, target, part, Math.min(progress*1.4,1));
      }
      ctx.globalAlpha = 1;
      host.setAttribute('data-model-ready','');
      if (moving) requestFrame();
    }
    function requestFrame() {
      if (!frame && visible && layers) frame = requestAnimationFrame(paint);
    }
    function resize() {
      const w=host.clientWidth,h=host.clientHeight;
      if (!w || !h) return;
      ratio=Math.min(window.devicePixelRatio||1,2);
      scale=Math.min(w/width,h/height)*1.08;
      left=(w-width*scale)/2; top=(h-height*scale)/2;
      const nextW=Math.round(w*ratio),nextH=Math.round(h*ratio);
      if (canvas.width!==nextW || canvas.height!==nextH) {
        canvas.width=nextW;canvas.height=nextH;
      }
      requestFrame();
    }
    function sync() {
      selected=getState();startPose=pose;entranceStart=null;
      if (reduced.matches || !visible) { pose=states[selected]; transitionStart=null; }
      else transitionStart=performance.now();
      requestFrame();
    }
    function load() {
      const base=new URL(poster.currentSrc || poster.src, document.baseURI);
      return Promise.all(names.map(name => {
        const url=new URL('building-model-'+name+'.webp',base);
        url.search=base.search;
        const im=new Image();
        return new Promise((resolve,reject) => {
          im.onload=()=>{
            if (im.decode) im.decode().then(()=>resolve(im), reject);
            else resolve(im);
          };
          im.onerror=reject;
          im.src=url.href;
        });
      }));
    }
    const arabic = document.documentElement.lang === 'ar';
    const expand = document.createElement('button');
    expand.className = 'model-expand';
    expand.type = 'button';
    expand.textContent = arabic ? 'تكبير المجسّم' : 'View detail';
    expand.setAttribute('aria-haspopup','dialog');
    host.append(expand);
    expand.addEventListener('click', () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'model-detail';
      dialog.setAttribute('aria-label',arabic ? 'تفاصيل المبنى' : 'Building detail');
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = arabic ? 'إغلاق' : 'Close';
      const pane = document.createElement('div');
      pane.className = 'model-detail-pane';
      const image = poster.cloneNode();
      image.className = '';
      if (layers) {
        const still = document.createElement('canvas');
        still.width = layers[0].naturalWidth;
        still.height = layers[0].naturalHeight;
        const brush = still.getContext('2d');
        brush.scale(still.width / width, still.height / height);
        brush.fillStyle = '#e9eff3';
        brush.fillRect(0,0,width,height);
        states[getState()].forEach(([x,y,opacity],i) => {
          brush.globalAlpha = opacity;
          brush.drawImage(layers[i],x,y,width,height);
        });
        image.src = still.toDataURL('image/webp',.95);
      }
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.textContent = arabic ? 'تكبير' : 'Zoom in';
      zoom.setAttribute('aria-pressed','false');
      zoom.onclick = () => {
        const active = pane.classList.toggle('is-zoomed');
        zoom.setAttribute('aria-pressed',String(active));
        zoom.textContent = active ? (arabic ? 'تصغير' : 'Zoom out') : (arabic ? 'تكبير' : 'Zoom in');
        pane.scrollLeft = (pane.scrollWidth-pane.clientWidth)/2 * (arabic ? -1 : 1);
        pane.scrollTop = (pane.scrollHeight-pane.clientHeight)/2;
      };
      const controls = document.createElement('div');
      controls.className = 'model-detail-controls';
      controls.append(zoom,close);
      close.onclick = () => dialog.close();
      dialog.addEventListener('close',() => {dialog.remove();expand.focus();},{once:true});
      pane.append(image);
      dialog.append(controls,pane);
      document.body.append(dialog);
      dialog.showModal();
      close.focus();
    });
    new MutationObserver(sync).observe(host,{attributes:true,attributeFilter:['data-state']});
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
    else window.addEventListener('resize', resize);
    reduced.addEventListener('change',sync);
    resize();
    function enter() {
      if (!entranceShown && layers && visible) {
        entranceShown=true;
        if (selected === 'facility' && !reduced.matches && transitionStart===null) entranceStart=performance.now();
      }
      requestFrame();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries=>{
        visible=entries[0].isIntersecting;
        if (visible) enter();
        else {
          cancelAnimationFrame(frame);frame=0;entranceStart=null;transitionStart=null;pose=states[selected];
        }
      }).observe(host);
    }
    // Loading never hides the poster. An unsupported or missing pass leaves it intact.
    load().then(result=>{layers=result;resize();enter();}).catch(()=>{});
  }
  document.querySelectorAll('[data-building-model]').forEach(mount);
})();
