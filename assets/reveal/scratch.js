function setupScratch(canvas, reveal) {
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = '#edf58a';
  ctx.fillRect(0, 0, w, h);
  const cover = new Image();
  cover.onload = () => {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(cover,169,328,952,1689,0,0,w,h);
    ctx.restore();
  };
  cover.src = './assets/reveal/ticket.jpg';
  let previous, pointer, checked = 0;
  function stroke(e) {
    const box = canvas.getBoundingClientRect();
    const x = (e.clientX-box.left)*w/box.width, y = (e.clientY-box.top)*h/box.height;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 58;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(previous?.x ?? x, previous?.y ?? y);
    ctx.lineTo(x+.01,y+.01);
    ctx.stroke();
    previous = {x,y};
  }
  function check() {
    const data = ctx.getImageData(0,0,w,h).data;
    let erased=0, total=0;
    for(let y=6;y<h;y+=12) for(let x=6;x<w;x+=12) {
      total++;
      if(data[(y*w+x)*4+3]<128) erased++;
    }
    if(erased/total>=.45) reveal();
  }
  canvas.onpointerdown = e => {
    if(pointer!==undefined || e.button!==0) return;
    pointer=e.pointerId;
    canvas.setPointerCapture(pointer);
    stroke(e);
  };
  canvas.onpointermove = e => {
    if(e.pointerId!==pointer) return;
    stroke(e);
    if(performance.now()-checked>180) {checked=performance.now();check();}
  };
  canvas.onlostpointercapture = () => {pointer=undefined;previous=null;if(canvas.isConnected) check();};
}
