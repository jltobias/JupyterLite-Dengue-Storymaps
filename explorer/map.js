const radians = Math.PI / 180;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wrap = lon => ((lon + 180) % 360 + 360) % 360 - 180;
const located = stop => Number.isFinite(stop.lon) && Number.isFinite(stop.lat);

export class OutbreakMap {
  constructor(canvas, select, world) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.select = select;
    this.world = world;
    const buffer = document.createElement('canvas');
    // Downsample once so narrow country boundaries remain visible on a small globe.
    this.textureWidth = buffer.width = 1080;
    this.textureHeight = buffer.height = 540;
    const context = buffer.getContext('2d', {willReadFrequently: true});
    context.imageSmoothingQuality = 'high';
    context.drawImage(world, 0, 0, buffer.width, buffer.height);
    this.texture = context.getImageData(0, 0, buffer.width, buffer.height).data;
    this.sphere = document.createElement('canvas');
    this.reset();
    this.pins = [];
    this.controls = document.querySelector('#map-tools');
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(canvas);
    canvas.addEventListener('pointerdown', event => this.startDrag(event));
    canvas.addEventListener('pointermove', event => this.move(event));
    canvas.addEventListener('pointerup', event => this.finishDrag(event));
    canvas.addEventListener('lostpointercapture', () => {
      this.drag = null;
      canvas.classList.remove('dragging');
    });
  }

  reset() {
    this.zoom = 1;
    this.panX = this.panY = 0;
    this.pitch = 51;
    this.bearing = -8;
    this.lon = 12;
    this.lat = 12;
    this.centerSelected();
  }

  centerSelected() {
    if (!this.selected || !located(this.selected)) {
      this.lon = 12;
      this.lat = 12;
      this.panX = this.panY = 0;
      return;
    }
    this.lon = this.selected.lon;
    this.lat = this.selected.lat;
    if (this.view === 'map' && this.zoom > 1 && this.rect) {
      this.panX = -this.selected.lon / 360 * this.rect.w;
      this.panY = this.selected.lat / 180 * this.rect.h;
    }
  }

  update(view, stops, selected) {
    const changed = this.view !== view;
    const newStop = this.selected !== selected;
    this.view = view;
    this.stops = stops;
    this.selected = selected;
    if (changed) {
      this.reset();
      this.buildControls();
    } else if (newStop) {
      this.centerSelected();
    }
    this.syncControls();
    this.schedule();
  }

  buildControls() {
    this.controls.replaceChildren();
    this.ranges = [];
    const range = (name, prop, min, max, step, suffix = '') => {
      const label = document.createElement('label');
      label.append(name);
      const input = document.createElement('input');
      input.type = 'range';
      Object.assign(input, {min, max, step});
      input.addEventListener('input', () => {
        this[prop] = +input.value;
        this.syncControls();
        this.schedule();
      });
      label.append(input);
      this.controls.append(label);
      this.ranges.push({input, prop, suffix});
    };
    if (this.view === 'map') range('Zoom', 'zoom', 1, 4, 0.25, '×');
    if (this.view === 'globe') {
      range('Longitude', 'lon', -180, 180, 1, '°');
      range('Latitude', 'lat', -90, 90, 1, '°');
    }
    if (this.view === 'relief') {
      range('Tilt', 'pitch', 15, 70, 1, '°');
      range('Bearing', 'bearing', -35, 35, 1, '°');
    }
    const resetButton = document.createElement('button');
    resetButton.textContent = 'Reset view';
    resetButton.addEventListener('click', () => {
      this.reset();
      this.syncControls();
      this.schedule();
    });
    this.controls.append(resetButton);
  }

  syncControls() {
    for (const {input, prop, suffix} of this.ranges || []) {
      input.value = this[prop];
      input.setAttribute('aria-valuetext', Number(input.value) + suffix);
    }
    this.canvas.classList.toggle('can-drag', this.view === 'globe' || (this.view === 'map' && this.zoom > 1));
  }

  schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.paint();
    });
  }

  paint() {
    const canvas = this.canvas;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !this.stops) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = this.ctx;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#102f37';
    ctx.fillRect(0, 0, w, h);
    const project = this.view === 'globe' ? this.globe(w, h) :
      this.view === 'relief' ? this.relief(w, h) : this.flat(w, h);
    this.pins = this.stops.filter(located).map(stop => ({stop, ...project(stop)}))
      .filter(pin => pin.visible !== false)
      .sort((a,b) => a.groundY - b.groundY);
    for (const pin of this.pins) this.marker(pin);
    const selected = this.pins.find(pin => pin.stop === this.selected);
    if (selected) {
      this.marker(selected, true);
      this.label(selected, w, h);
    }
  }

  flat(w, h) {
    const mw = Math.min(w - 16, (h - 20) * 2) * this.zoom;
    const mh = mw / 2;
    this.panX = clamp(this.panX, -Math.max(0, (mw - w + 16) / 2), Math.max(0, (mw - w + 16) / 2));
    this.panY = clamp(this.panY, -Math.max(0, (mh - h + 20) / 2), Math.max(0, (mh - h + 20) / 2));
    const left = (w - mw) / 2 + this.panX, top = (h - mh) / 2 + this.panY;
    this.ctx.drawImage(this.world, left, top, mw, mh);
    this.rect = {w:mw,h:mh};
    return stop => {
      const x = left + (stop.lon + 180) / 360 * mw;
      const y = top + (90 - stop.lat) / 180 * mh;
      return {x,y,groundY:y};
    };
  }

  relief(w, h) {
    const ctx = this.ctx;
    const angle = this.bearing * radians, pitch = this.pitch * radians;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const heightScale = Math.min(h * .27, w * .13);
    const s = Math.min((w - 20) / (360 * Math.abs(ca) + 180 * Math.abs(sa)),
      (h - 20 - heightScale) / ((360 * Math.abs(sa) + 180 * Math.abs(ca)) * cp));
    const cx = w / 2, cy = (h + heightScale) / 2;
    ctx.save();
    ctx.transform(s * ca, s * sa * cp, -s * sa, s * ca * cp, cx, cy);
    ctx.fillStyle = '#081f25';
    ctx.fillRect(-180, -90 + 3/s, 360, 180);
    ctx.drawImage(this.world, -180, -90, 360, 180);
    ctx.restore();
    const first = Math.min(...this.stops.map(stop => stop.year));
    const last = Math.max(...this.stops.map(stop => stop.year));
    const centuries = Math.max(1, last - first) / 100;
    const scaleHeight = heightScale * sp / centuries;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#f6ead0';
    ctx.strokeStyle = '#f3dba9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 14);
    ctx.lineTo(22, 14);
    ctx.moveTo(19, 14);
    ctx.lineTo(19, 14 + scaleHeight);
    ctx.moveTo(16, 14 + scaleHeight);
    ctx.lineTo(22, 14 + scaleHeight);
    ctx.stroke();
    ctx.fillText('100 years', 28, 19 + scaleHeight / 2);
    return stop => {
      const x = cx + s * (ca * stop.lon + sa * stop.lat);
      const groundY = cy + s * cp * (sa * stop.lon - ca * stop.lat);
      const height = heightScale * (stop.year - first) / Math.max(1,last - first);
      return {x, y:groundY - sp * height, groundY};
    };
  }

  globe(w, h) {
    const ctx = this.ctx;
    const radius = Math.max(1,Math.floor(Math.min(w,h) * .46));
    const cx = w / 2, cy = h / 2;
    // Invert the orthographic projection for every visible point on the sphere.
    const n = Math.min(620, Math.ceil(radius * 2 * Math.min(devicePixelRatio || 1,1.4)));
    const key = [n, this.lon, this.lat].join('|');
    const lat = this.lat * radians, lon = this.lon * radians;
    const sp = Math.sin(lat), cp = Math.cos(lat);
    if (key !== this.sphereKey) {
      this.sphere.width = this.sphere.height = n;
      const sphereCtx = this.sphere.getContext('2d');
      const image = sphereCtx.createImageData(n,n);
      const pixels = image.data, source = this.texture;
      const tw = this.textureWidth, th = this.textureHeight;
      for (let row = 0; row < n; row++) {
        const y = 1 - 2 * (row + .5) / n;
        for (let col = 0; col < n; col++) {
          const x = 2 * (col + .5) / n - 1;
          const z2 = 1 - x*x - y*y;
          if (z2 < 0) continue;
          const z = Math.sqrt(z2);
          const longitude = lon + Math.atan2(x, z * cp - y * sp);
          const latitude = Math.asin(clamp(y * cp + z * sp, -1, 1));
          const sx = ((Math.floor((longitude / (Math.PI * 2) + .5) * tw) % tw) + tw) % tw;
          const sy = clamp(Math.floor((.5 - latitude / Math.PI) * th),0,th - 1);
          const k = (sy * tw + sx) * 4, j = (row*n + col)*4;
          const shade = .64 + .40 * z - .09 * x + .06 * y;
          pixels[j] = source[k]*shade; pixels[j+1] = source[k+1]*shade;
          pixels[j+2] = source[k+2]*shade; pixels[j+3] = 255;
        }
      }
      sphereCtx.putImageData(image,0,0);
      this.sphereKey = key;
    }
    ctx.drawImage(this.sphere, cx-radius,cy-radius,2*radius,2*radius);
    ctx.strokeStyle = '#82a8a5';
    ctx.lineWidth = 1;
    ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.stroke();
    return stop => {
      const phi = stop.lat*radians, delta = stop.lon*radians - lon;
      const cos = Math.cos(phi), depth = sp*Math.sin(phi) + cp*cos*Math.cos(delta);
      const x = cx + radius * cos * Math.sin(delta);
      const y = cy - radius * (cp*Math.sin(phi) - sp*cos*Math.cos(delta));
      return {x,y,groundY:y,visible:depth > 0};
    };
  }

  marker(pin, active = false) {
    const ctx = this.ctx;
    if (this.view === 'relief') {
      ctx.strokeStyle = active ? '#ffba7d' : '#f3dba9';
      ctx.lineWidth = active ? 2 : 1.4;
      ctx.beginPath();ctx.moveTo(pin.x,pin.groundY);ctx.lineTo(pin.x,pin.y);ctx.stroke();
    }
    if (active) {
      ctx.fillStyle = '#ff915733';
      ctx.strokeStyle = '#ffd5a7';
      ctx.lineWidth = 1;
      ctx.beginPath();ctx.arc(pin.x,pin.y,11,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.beginPath();ctx.arc(pin.x,pin.y,active ? 5.8 : 4,0,Math.PI*2);
    ctx.fillStyle = active ? '#ff9859' : '#ffe3a1';
    ctx.strokeStyle = '#213b40';ctx.lineWidth = 1.4;ctx.fill();ctx.stroke();
  }

  label(pin, w, h) {
    if (pin.x < 0 || pin.y < 0 || pin.x > w || pin.y > h) return;
    const ctx = this.ctx;
    ctx.font = '600 13px system-ui, sans-serif';
    const label = pin.stop.period;
    const width = ctx.measureText(label).width + 14;
    const x = clamp(pin.x + 11, 1, w - width);
    const y = clamp(pin.y - 26, 1, h - 24);
    ctx.fillStyle = '#fff3d9';ctx.fillRect(x,y,width,22);
    ctx.fillStyle = '#17343a';ctx.fillText(label,x+7,y+15);
  }

  startDrag(event) {
    if (event.button !== 0) return;
    this.drag = {x:event.clientX,y:event.clientY,lon:this.lon,lat:this.lat,
      panX:this.panX,panY:this.panY,moved:false};
    this.canvas.setPointerCapture(event.pointerId);
  }

  move(event) {
    if (!this.drag) return;
    const dx = event.clientX - this.drag.x, dy = event.clientY - this.drag.y;
    if (Math.hypot(dx,dy) > 4) this.drag.moved = true;
    if (!this.drag.moved) return;
    this.canvas.classList.add('dragging');
    if (this.view === 'globe') {
      this.lon = wrap(this.drag.lon - dx * .45);
      this.lat = clamp(this.drag.lat + dy * .45, -90, 90);
    } else if (this.view === 'map') {
      this.panX = this.drag.panX + dx;
      this.panY = this.drag.panY + dy;
    }
    this.syncControls();
    this.schedule();
  }

  finishDrag(event) {
    if (!this.drag || this.drag.moved) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    const nearby = this.pins.map(pin => ({pin,dist:Math.hypot(x-pin.x,y-pin.y)}))
      .filter(hit => hit.dist < 13).sort((a,b) => a.dist-b.dist);
    if (nearby.length) this.select(nearby[0].pin.stop.id);
  }
}
