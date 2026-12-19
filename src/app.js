/* ==========================================================================
   MONDAY STU — M-LOK RELIEF COVER EDITOR
   Single-file, client-side. Base meshes: 2 / 3 / 4.STL from workspace.
   ========================================================================== */
(function () {
  'use strict';

  const ASSETS = window.MLOK_ASSETS || {};
  const LENGTHS = { 2: 80, 3: 120, 4: 160 };
  const TOP_Z = 6.0;
  const TOP_X0 = 1.0;
  const TOP_Y0 = 2.0;
  const TOP_X1 = (L) => L - 1.0;
  const TOP_Y1 = 14.0;
  const HOLE_X = 10.0;
  const HOLE_Y = 8.0;
  const HOLE_R = 5.12;
  const HOLE_INNER_R = 2.1;
  const FRAME_GUARD = 0.9;
  const FRAME_R = HOLE_R + FRAME_GUARD;
  const IMAGE_PAD = 0.55;
  const PATCH_PAD = 0.62;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    if (b <= a) return x < a ? 0 : 1;
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const fmt = (v, n) => Number(v).toFixed(n == null ? 1 : n);
  const fmt2 = (v) => Number(v).toFixed(2);
  const fmtInt = (v) => Math.round(v).toLocaleString('en-US');

  const el = {
    app: $('#app'),
    workspace: $('.workspace'),
    stage: $('.stage'),
    preview: $('.preview'),
    viewSplitter: $('#viewSplitter'),
    headLength: $('#headLength'),
    headMode: $('#headMode'),
    headTris: $('#headTris'),
    exportBtn: $('#exportBtn'),
    previewChip: $('#previewChip'),
    editorWrap: $('#editorWrap'),
    editorCanvas: $('#editorCanvas'),
    hudX: $('#hudX'),
    hudY: $('#hudY'),
    hudScale: $('#hudScale'),
    editorStatus: $('#editorStatus'),
    editorStatusDot: $('#editorStatusDot'),
    baseDim: $('#baseDim'),
    lengthMeta: $('#lengthMeta'),
    marginRange: $('#marginRange'),
    marginVal: $('#marginVal'),
    gridVal: $('#gridVal'),
    precisionRange: $('#precisionRange'),
    precisionEff: $('#precisionEff'),
    railQuality: $('#railQuality'),
    frameModeSeg: $('#frameModeSeg'),
    frameModeMeta: $('#frameModeMeta'),
    frameNote: $('#frameNote'),
    marginField: $('#marginField'),
    lengthSeg: $('#lengthSeg'),
    directionVal: $('#directionVal'),
    riseRange: $('#riseRange'),
    riseVal: $('#riseVal'),
    invertReliefCheck: $('#invertReliefCheck'),
    invertRow: $('#invertRow'),
    depthRange: $('#depthRange'),
    depthVal: $('#depthVal'),
    totalHeight: $('#totalHeight'),
    reliefRangeVal: $('#reliefRangeVal'),
    stageTotalHeight: $('#stageTotalHeight'),
    widthRange: $('#widthRange'),
    widthVal: $('#widthVal'),
    posX: $('#posX'),
    posY: $('#posY'),
    rotateSeg: $('#rotateSeg'),
    reliefStats: $('#reliefStats'),
    stageRelief: $('#stageRelief'),
    stageGrid: $('#stageGrid'),
    stageMasks: $('#stageMasks'),
    layerTabs: $('#layerTabs'),
    layerCount: $('#layerCount'),
    layerBack: $('#layerBack'),
    layerFront: $('#layerFront'),
    railPanel: $('#railPanel'),
    railJump: $('#railJump'),
    fileInput: $('#fileInput'),
    fileName: $('#fileName'),
    fileMeta: $('#fileMeta'),
    sourceThumb: $('#sourceThumb'),
    sampleBtn: $('#sampleBtn'),
    presetGrid: $('#presetGrid'),
    methodSeg: $('#methodSeg'),
    methodVal: $('#methodVal'),
    methodMeta: $('#methodMeta'),
    thresholdRange: $('#thresholdRange'),
    thresholdVal: $('#thresholdVal'),
    lineWidthRange: $('#lineWidthRange'),
    lineWidthVal: $('#lineWidthVal'),
    edgeRange: $('#edgeRange'),
    edgeVal: $('#edgeVal'),
    levelsRange: $('#levelsRange'),
    levelsVal: $('#levelsVal'),
    contrastRange: $('#contrastRange'),
    contrastVal: $('#contrastVal'),
    gammaRange: $('#gammaRange'),
    gammaVal: $('#gammaVal'),
    invertCheck: $('#invertCheck'),
    cropCheck: $('#cropCheck'),
    autoContrastCheck: $('#autoContrastCheck'),
    removeBgCheck: $('#removeBgCheck'),
    imageStats: $('#imageStats'),
    maskList: $('#maskList'),
    maskEmpty: $('#maskEmpty'),
    railMaskCount: $('#railMaskCount'),
    holeBVal: $('#holeBVal'),
    holeBNote: $('#holeBNote'),
    bayVal: $('#bayVal'),
    addRectBtn: $('#addRectBtn'),
    addEllipseBtn: $('#addEllipseBtn'),
    clearMasksBtn: $('#clearMasksBtn'),
    deleteMaskBtn: $('#deleteMaskBtn'),
    centerBtn: $('#centerBtn'),
    fitBtn: $('#fitBtn'),
    previewWrap: $('#previewWrap'),
    threeCanvas: $('#threeCanvas'),
    previewFail: $('#previewFail'),
    roL: $('#roL'),
    roH: $('#roH'),
    roTris: $('#roTris'),
    footPart: $('#footPart'),
    footRelief: $('#footRelief'),
    footSize: $('#footSize'),
    toast: $('#toast'),
    previewChip: $('#previewChip')
  };

  /* ======================================================================
     STATE
     ====================================================================== */
  const state = {
    lengthKey: '3',
    length: LENGTHS['3'],
    margin: 1.0,
    frameMode: 'center',
    grid: 0.02,
    rise: 0,
    depth: 0.5,
    invertRelief: false,
    placement: { x: 60, y: 8, w: 52, rot: 0 },
    proc: {
      method: 'line',
      threshold: 0.5,
      lineWidth: 0.55,
      edge: 0.35,
      levels: 5,
      contrast: 1.0,
      gamma: 1.0,
      invert: false,
      crop: true,
      autoContrast: true,
      removeBg: true
    },
    source: null,
    layers: [],
    activeId: null,
    preset: null,
    presetData: null,
    sourceInfo: { name: 'MONDAY STU / SAMPLE', meta: '示例图案 · 点击或拖入添加图层', isSample: true },
    pattern: null,
    masks: [],
    selected: { kind: 'image' },
    tool: 'select',
    dragging: null,
    hover: null,
    hoverMM: { x: 0, y: 0 },
    pointerActive: false,
    splitRatio: 0.55
  };

  let layerSeq = 0;
  let meshData = null;
  let assetBases = null;
  let sampleCanvas = null;
  let isBuilding = false;
  let buildTimer = 0;
  let finalBuildTimer = 0;
  let processTimer = 0;
  let toastTimer = 0;

  const procCanvas = document.createElement('canvas');
  const procCtx = procCanvas.getContext('2d', { willReadFrequently: true });
  let maskSeq = 0;

  /* ======================================================================
     ASSET / STL
     ====================================================================== */
  function b64ToArrayBuffer(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function parseBinarySTL(b64) {
    const buf = b64ToArrayBuffer(b64);
    const dv = new DataView(buf);
    const n = dv.getUint32(80, true);
    const out = new Float32Array(n * 9);
    let p = 84;
    let o = 0;
    for (let i = 0; i < n; i++) {
      p += 12;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      out[o++] = dv.getFloat32(p, true); p += 4;
      p += 2;
    }
    return out;
  }

  function getBase(key) {
    if (!assetBases) {
      assetBases = {};
      for (const k of Object.keys(LENGTHS)) {
        try { assetBases[k] = parseBinarySTL(ASSETS.stl[k]); }
        catch (e) { console.error('STL parse failed', k, e); assetBases[k] = new Float32Array(); }
      }
    }
    return assetBases[key];
  }

  /* ======================================================================
     GEOMETRY UTILITIES
     ====================================================================== */
  function frameIsFull() {
    return state.frameMode === 'full';
  }

  function getFrameBounds() {
    const L = state.length;
    if (frameIsFull()) {
      return {
        x0: TOP_X0, x1: TOP_X1(L), y0: TOP_Y0, y1: TOP_Y1,
        w: TOP_X1(L) - TOP_X0, h: TOP_Y1 - TOP_Y0
      };
    }
    const m = state.margin;
    const y0 = TOP_Y0 + m;
    const y1 = TOP_Y1 - m;
    const dy = Math.min(FRAME_R, Math.abs(y0 - HOLE_Y));
    const q = Math.sqrt(Math.max(0, FRAME_R * FRAME_R - dy * dy));
    const x0 = Math.max(TOP_X0, HOLE_X + q);
    const x1 = Math.min(TOP_X1(L), L - HOLE_X - q);
    return {
      x0, x1: Math.max(x0 + 2, x1),
      y0, y1: Math.max(y0 + 2, y1),
      w: Math.max(2, x1 - x0),
      h: Math.max(2, y1 - y0)
    };
  }

  function getBay() { return getFrameBounds(); }

  function getFrameInnerBounds() {
    if (frameIsFull()) return getFrameBounds();
    const L = state.length;
    const m = state.margin;
    const y0 = TOP_Y0 + m;
    const y1 = TOP_Y1 - m;
    return {
      x0: HOLE_X + FRAME_R,
      x1: L - HOLE_X - FRAME_R,
      y0, y1,
      w: Math.max(2, L - 2 * (HOLE_X + FRAME_R)),
      h: Math.max(2, y1 - y0)
    };
  }

  function frameSideAt(y) {
    const L = state.length;
    const q = Math.sqrt(Math.max(0, FRAME_R * FRAME_R - (y - HOLE_Y) * (y - HOLE_Y)));
    return { x0: HOLE_X + q, x1: L - HOLE_X - q };
  }

  function activeLayer() {
    if (!state.layers.length) return null;
    return state.layers.find((l) => l.id === state.activeId) || state.layers[0];
  }

  function setActiveLayer(layer) {
    if (!layer) {
      state.activeId = null;
      state.source = null;
      state.sourceInfo = { name: '', meta: '', isSample: false };
      state.pattern = null;
      state.preset = null;
      state.presetData = null;
      return;
    }
    state.activeId = layer.id;
    state.source = layer.source;
    state.sourceInfo = layer.sourceInfo;
    state.pattern = layer.pattern;
    state.placement = layer.placement;
    state.preset = layer.preset || null;
    state.presetData = layer.presetData || null;
  }

  function reliefTopOffset() {
    return state.invertRelief ? state.depth : state.rise;
  }

  function totalHeightMm() {
    return 6 + reliefTopOffset();
  }

  function layerAspect(layer) {
    if (!layer || !layer.pattern) return 1;
    const a = layer.pattern.w / layer.pattern.h;
    return layer.placement.rot === 90 ? 1 / a : a;
  }

  function layerPlacementRect(layer) {
    const ar = layerAspect(layer);
    const h = layer.placement.w / ar;
    return {
      x0: layer.placement.x - layer.placement.w / 2,
      x1: layer.placement.x + layer.placement.w / 2,
      y0: layer.placement.y - h / 2,
      y1: layer.placement.y + h / 2,
      w: layer.placement.w,
      h
    };
  }

  function renderLayerDock() {
    if (!el.layerTabs) return;
    const active = activeLayer();
    el.layerTabs.innerHTML = '';
    state.layers.forEach((layer, index) => {
      const b = document.createElement('div');
      b.className = 'layer-tab' + (layer === active ? ' active' : '');
      b.dataset.layerId = String(layer.id);
      b.tabIndex = 0;
      b.setAttribute('role', 'button');
      b.setAttribute('aria-pressed', layer === active ? 'true' : 'false');
      const name = (layer.sourceInfo && layer.sourceInfo.name) || `图层 ${index + 1}`;
      b.innerHTML = `<span class="lt-index">${String(index + 1).padStart(2, '0')}</span><span class="lt-name"></span>`;
      b.querySelector('.lt-name').textContent = name;
      if (state.layers.length > 1) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'lt-del';
        del.dataset.delLayer = String(layer.id);
        del.title = '删除此图层';
        del.setAttribute('aria-label', `删除 ${name}`);
        del.textContent = '×';
        b.appendChild(del);
      }
      el.layerTabs.appendChild(b);
    });
    if (el.layerCount) el.layerCount.textContent = String(state.layers.length);
    const idx = active ? state.layers.indexOf(active) : -1;
    if (el.layerFront) el.layerFront.disabled = idx <= 0;
    if (el.layerBack) el.layerBack.disabled = idx < 0 || idx >= state.layers.length - 1;
  }

  function activateLayer(layer) {
    if (!layer) return;
    setActiveLayer(layer);
    state.selected = { kind: 'image' };
    syncUI();
    updatePresetUI();
    renderLayerDock();
    drawEditor();
  }

  function moveActiveLayer(dir) {
    const active = activeLayer();
    if (!active) return;
    const from = state.layers.indexOf(active);
    const to = clamp(from + dir, 0, state.layers.length - 1);
    if (to === from) return;
    state.layers.splice(from, 1);
    state.layers.splice(to, 0, active);
    renderLayerDock();
    drawEditor();
    scheduleBuild(0);
    setStatus(dir < 0 ? '图层前移 · 遮挡关系已更新' : '图层后移 · 遮挡关系已更新', true);
  }

  function deleteLayer(id) {
    if (state.layers.length <= 1) {
      toast('LAYER', '至少保留一个图层');
      return;
    }
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx < 0) return;
    const wasActive = state.layers[idx].id === state.activeId;
    state.layers.splice(idx, 1);
    if (wasActive) {
      const next = state.layers[Math.min(idx, state.layers.length - 1)];
      setActiveLayer(next);
    }
    state.selected = { kind: 'image' };
    syncUI();
    updatePresetUI();
    renderLayerDock();
    syncMaskList();
    drawEditor();
    scheduleBuild(0);
    setStatus('图层已删除', true);
  }

  function displayAspect() {
    if (!state.pattern) return 1;
    const a = state.pattern.w / state.pattern.h;
    return state.placement.rot === 90 ? 1 / a : a;
  }

  function getPlacementRect() {
    const ar = displayAspect();
    const h = state.placement.w / ar;
    return {
      x0: state.placement.x - state.placement.w / 2,
      x1: state.placement.x + state.placement.w / 2,
      y0: state.placement.y - h / 2,
      y1: state.placement.y + h / 2,
      w: state.placement.w,
      h
    };
  }

  function maxImageWidth() {
    return Math.max(220, state.length * 2);
  }

  // Image placement is intentionally not constrained to the relief frame.
  // Only a generous scene bound is applied so it cannot be lost forever.
  function clampPlacement() {
    const L = state.length;
    const w = Number(state.placement.w);
    const x = Number(state.placement.x);
    const y = Number(state.placement.y);
    state.placement.w = clamp(Number.isFinite(w) ? w : 52, 2, maxImageWidth());
    state.placement.x = clamp(Number.isFinite(x) ? x : L / 2, -L, L * 2);
    state.placement.y = clamp(Number.isFinite(y) ? y : 8, -16, 32);
  }

  function fitPlacement(center) {
    const f = getFrameInnerBounds();
    const ar = displayAspect();
    const maxW = Math.max(4, f.w - IMAGE_PAD * 2);
    const maxH = Math.max(2, f.h - IMAGE_PAD * 2);
    let w = Math.min(maxW, maxH * ar);
    w = Math.max(2, w);
    state.placement.w = Math.round(w * 10) / 10;
    if (center !== false) {
      state.placement.x = (f.x0 + f.x1) / 2;
      state.placement.y = (f.y0 + f.y1) / 2;
    }
    clampPlacement();
  }

  function getPatchRect() {
    const f = getFrameBounds();
    if (frameIsFull()) {
      return { x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, w: f.w, h: f.h };
    }
    const x0 = Math.max(TOP_X0, f.x0 - PATCH_PAD);
    const x1 = Math.min(TOP_X1(state.length), f.x1 + PATCH_PAD);
    const y0 = Math.max(TOP_Y0, f.y0 - PATCH_PAD);
    const y1 = Math.min(TOP_Y1, f.y1 + PATCH_PAD);
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
  }

  function sampleLayerAt(layer, x, y) {
    const p = layer.pattern;
    if (!p) return { h: 0, cover: 0 };
    const r = layerPlacementRect(layer);
    if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) return { h: 0, cover: 0 };
    const u = (x - r.x0) / r.w;
    const v = (y - r.y0) / r.h;
    let sx, sy;
    if (layer.placement.rot === 90) {
      sx = 1 - v;
      sy = 1 - u;
    } else {
      sx = u;
      sy = 1 - v;
    }
    const w = p.w, h = p.h;
    const px = clamp(sx * (w - 1), 0, w - 1);
    const py = clamp(sy * (h - 1), 0, h - 1);
    const x0 = Math.floor(px), y0 = Math.floor(py);
    const x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
    const fx = px - x0, fy = py - y0;
    const sample = (arr) => arr
      ? lerp(lerp(arr[y0 * w + x0], arr[y0 * w + x1], fx), lerp(arr[y1 * w + x0], arr[y1 * w + x1], fx), fy)
      : 0;
    const height = sample(p.heights);
    const cov = sample(p.cover);
    const iedge = Math.min(x - r.x0, r.x1 - x, y - r.y0, r.y1 - y);
    return { h: height, cover: cov * smoothstep(0, 0.18, iedge) };
  }

  function layerAtPoint(x, y) {
    for (const layer of state.layers) {
      if (!layer.pattern) continue;
      const s = sampleLayerAt(layer, x, y);
      if (s.cover > 0.08) return layer;
    }
    return null;
  }

  function maskFactorAt(x, y) {
    let f = 1;
    const feather = 0.16;
    for (const mk of state.masks) {
      if (!mk.enabled) continue;
      if (mk.type === 'rect') {
        const x0 = Math.min(mk.x, mk.x + mk.w);
        const x1 = Math.max(mk.x, mk.x + mk.w);
        const y0 = Math.min(mk.y, mk.y + mk.h);
        const y1 = Math.max(mk.y, mk.y + mk.h);
        if (x > x0 && x < x1 && y > y0 && y < y1) {
          const d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
          f *= 1 - smoothstep(0, feather, d);
        }
      } else {
        const cx = mk.x + mk.w / 2;
        const cy = mk.y + mk.h / 2;
        const rx = Math.max(0.2, Math.abs(mk.w) / 2);
        const ry = Math.max(0.2, Math.abs(mk.h) / 2);
        const q = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
        if (q < 1) {
          const d = (1 - q) * Math.min(rx, ry);
          f *= 1 - smoothstep(0, feather, d);
        }
      }
    }
    return f;
  }

  function frameFactorAt(x, y) {
    const L = state.length;
    if (frameIsFull()) {
      if (x < TOP_X0 || x > TOP_X1(L) || y < TOP_Y0 || y > TOP_Y1) return 0;
      let f = smoothstep(0, 0.28, Math.min(x - TOP_X0, TOP_X1(L) - x, y - TOP_Y0, TOP_Y1 - y));
      if (f <= 0) return 0;
      const d1 = Math.hypot(x - HOLE_X, y - HOLE_Y) - FRAME_R;
      const d2 = Math.hypot(x - (L - HOLE_X), y - HOLE_Y) - FRAME_R;
      f *= smoothstep(0, 0.55, Math.min(d1, d2));
      return f;
    }
    const f = getFrameBounds();
    if (y < f.y0 || y > f.y1) return 0;
    const side = frameSideAt(y);
    if (x < side.x0 || x > side.x1) return 0;
    const d = Math.min(x - side.x0, side.x1 - x, y - f.y0, f.y1 - y);
    return smoothstep(0, 0.16, d);
  }

  // Returns a signed millimetre offset from the 6 mm base surface.
  // Light areas can rise (rise > 0), dark/ink areas can sink (depth > 0).
  function reliefOffsetAt(x, y, patch) {
    if (state.rise <= 0 && state.depth <= 0) return 0;
    const edge = Math.min(x - patch.x0, patch.x1 - x, y - patch.y0, patch.y1 - y);
    let cover = smoothstep(0, frameIsFull() ? 0.35 : 0.5, edge);
    if (cover <= 0) return 0;
    const frame = frameFactorAt(x, y);
    if (frame <= 0) return 0;
    cover *= frame;
    cover *= maskFactorAt(x, y);
    if (cover <= 0) return 0;
    // Front-to-back layer compositing. Transparent pixels do not block lower
    // layers; opaque zero-height pixels do (they become a flat top layer).
    let h = 0, found = false;
    for (const layer of state.layers) {
      const s = sampleLayerAt(layer, x, y);
      if (s.cover >= 0.5) {
        h = s.h;
        found = true;
        break;
      }
    }
    if (!found) return 0;
    let offset = state.rise * (1 - h) - state.depth * h;
    if (state.invertRelief) offset = -offset;
    return cover * offset;
  }

  /* ======================================================================
     TOP CLIPPING / MESH BUILD
     ====================================================================== */
  function clipHalf(poly, axis, value, keepGreater) {
    const out = [];
    const eps = 1e-7;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const inA = keepGreater ? a[axis] >= value - eps : a[axis] <= value + eps;
      const inB = keepGreater ? b[axis] >= value - eps : b[axis] <= value + eps;
      if (inA) out.push(a);
      if (inA !== inB) {
        const t = (value - a[axis]) / (b[axis] - a[axis]);
        const p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
        out.push(p);
      }
    }
    return out;
  }

  function clipBand(poly, axis, lo, hi) {
    let p = clipHalf(poly, axis, lo, true);
    if (p.length < 3) return [];
    p = clipHalf(p, axis, hi, false);
    return p.length >= 3 ? p : [];
  }

  function addPoly(out, poly) {
    if (!poly || poly.length < 3) return;
    for (let i = 1; i < poly.length - 1; i++) {
      out.push(
        poly[0][0], poly[0][1], poly[0][2],
        poly[i][0], poly[i][1], poly[i][2],
        poly[i + 1][0], poly[i + 1][1], poly[i + 1][2]
      );
    }
  }

  function buildMeshData(gridOverride) {
    const grid = gridOverride || state.grid;
    const base = getBase(state.lengthKey);
    const patch = getPatchRect();
    const r = getPlacementRect();
    const x0 = patch.x0, x1 = patch.x1, y0 = patch.y0, y1 = patch.y1;
    const basePos = [];
    const triCount = base.length / 9;

    for (let t = 0; t < triCount; t++) {
      const i = t * 9;
      const ax = base[i], ay = base[i + 1], az = base[i + 2];
      const bx = base[i + 3], by = base[i + 4], bz = base[i + 5];
      const cx = base[i + 6], cy = base[i + 7], cz = base[i + 8];
      const isTop = az > TOP_Z - 1e-4 && bz > TOP_Z - 1e-4 && cz > TOP_Z - 1e-4;
      if (!isTop) {
        basePos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
        continue;
      }
      const tri = [[ax, ay, TOP_Z], [bx, by, TOP_Z], [cx, cy, TOP_Z]];
      // Outside the relief rectangle is a partition into four disjoint strips.
      addPoly(basePos, clipHalf(tri, 1, y1, true));
      addPoly(basePos, clipHalf(tri, 1, y0, false));
      let side = clipHalf(tri, 0, x0, false);
      side = clipBand(side, 1, y0, y1);
      addPoly(basePos, side);
      side = clipHalf(tri, 0, x1, true);
      side = clipBand(side, 1, y0, y1);
      addPoly(basePos, side);
    }

    // Axis builder: dense vertices only where the image can contribute.
    // The rest of the frame is flat, so a coarser grid is sufficient there.
    function pushAxisSegment(arr, a, b, step) {
      if (b - a < 1e-9) return;
      const n = Math.max(1, Math.ceil((b - a) / step));
      for (let k = 0; k <= n; k++) arr.push(a + (b - a) * k / n);
    }

    function makeAxis(start, end, dense0, dense1, fine, coarse) {
      const arr = [];
      const a = clamp(dense0, start, end);
      const b = clamp(dense1, start, end);
      if (b > a + 1e-7) {
        if (a > start + 1e-7) pushAxisSegment(arr, start, a, coarse);
        else arr.push(start);
        pushAxisSegment(arr, a, b, fine);
        if (end > b + 1e-7) pushAxisSegment(arr, b, end, coarse);
        else arr.push(end);
      } else {
        pushAxisSegment(arr, start, end, coarse);
      }
      const out = [];
      for (const v of arr) {
        if (!out.length || v - out[out.length - 1] > 1e-6) out.push(v);
      }
      if (out[0] > start + 1e-9) out.unshift(start);
      if (out[out.length - 1] < end - 1e-9) out.push(end);
      return out;
    }

    let ix0 = x1, ix1 = x0, iy0 = y1, iy1 = y0;
    for (const layer of state.layers) {
      if (!layer.pattern) continue;
      const lr = layerPlacementRect(layer);
      const lx0 = Math.max(x0, lr.x0), lx1 = Math.min(x1, lr.x1);
      const ly0 = Math.max(y0, lr.y0), ly1 = Math.min(y1, lr.y1);
      if (lx1 <= lx0 + 1e-6 || ly1 <= ly0 + 1e-6) continue;
      ix0 = Math.min(ix0, lx0); ix1 = Math.max(ix1, lx1);
      iy0 = Math.min(iy0, ly0); iy1 = Math.max(iy1, ly1);
    }
    const hasImageArea = ix1 > ix0 + 1e-6 && iy1 > iy0 + 1e-6;
    let fine = grid;
    let xs = [];
    let ys = [];
    const coarse = Math.max(0.18, Math.min(0.6, fine * 3));
    const maxVerts = 700000;
    for (let attempt = 0; attempt < 6; attempt++) {
      const cx0 = hasImageArea ? ix0 : x0;
      const cx1 = hasImageArea ? ix1 : x0;
      const cy0 = hasImageArea ? iy0 : y0;
      const cy1 = hasImageArea ? iy1 : y0;
      xs = makeAxis(x0, x1, cx0, cx1, fine, coarse);
      ys = makeAxis(y0, y1, cy0, cy1, fine, coarse);
      if (xs.length * ys.length <= maxVerts) break;
      fine *= Math.sqrt(xs.length * ys.length / maxVerts) * 1.01;
    }
    fine = Math.round(fine * 1000) / 1000;
    const nx = xs.length;
    const ny = ys.length;
    const verts = new Float32Array(nx * ny * 3);
    let vi = 0;
    for (let j = 0; j < ny; j++) {
      const y = ys[j];
      for (let i = 0; i < nx; i++) {
        const x = xs[i];
        const offset = reliefOffsetAt(x, y, patch);
        verts[vi++] = x;
        verts[vi++] = y;
        verts[vi++] = TOP_Z + offset;
      }
    }
    const idx = [];
    const holeCut = Math.max(1, HOLE_R - 0.10);
    for (let j = 0; j < ny - 1; j++) {
      const cy = (ys[j] + ys[j + 1]) / 2;
      for (let i = 0; i < nx - 1; i++) {
        // Both frame modes can overlap the screw holes with their rectangular
        // height-field bounds. Remove the actual through-holes from the grid.
        const cx = (xs[i] + xs[i + 1]) / 2;
        if (Math.hypot(cx - HOLE_X, cy - HOLE_Y) < holeCut) continue;
        if (Math.hypot(cx - (state.length - HOLE_X), cy - HOLE_Y) < holeCut) continue;
        const a = j * nx + i;
        const b = a + 1;
        const c = a + nx + 1;
        const d = a + nx;
        idx.push(a, b, c, a, c, d);
      }
    }
    const indices = new Uint32Array(idx);
    return {
      basePos: new Float32Array(basePos),
      reliefPos: verts,
      reliefIdx: indices,
      patch,
      placement: r,
      nx, ny, grid: fine, requestedGrid: grid, frameMode: state.frameMode,
      baseTris: basePos.length / 9,
      reliefTris: indices.length / 3,
      totalTris: basePos.length / 9 + indices.length / 3
    };
  }

  function estimateSTLSize(tris) { return 84 + tris * 50; }

  /* ======================================================================
     IMAGE PROCESSING
     ====================================================================== */
  function imageDimensions(img) {
    return {
      w: img.naturalWidth || img.videoWidth || img.width || 1,
      h: img.naturalHeight || img.videoHeight || img.height || 1
    };
  }

  function medianOf(arr) {
    if (!arr.length) return 0;
    arr.sort((a, b) => a - b);
    return arr[(arr.length / 2) | 0];
  }

  function analyzeSource(img) {
    const d = imageDimensions(img);
    const maxScan = 1600;
    const scale = Math.min(1, maxScan / Math.max(d.w, d.h));
    const tw = Math.max(2, Math.round(d.w * scale));
    const th = Math.max(2, Math.round(d.h * scale));
    const c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.clearRect(0, 0, tw, th);
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, 0, 0, tw, th);
    const id = cx.getImageData(0, 0, tw, th);
    const px = id.data;

    let transparent = 0;
    let samples = 0;
    for (let i = 3; i < px.length; i += 4 * 5) {
      samples++;
      if (px[i] < 250) transparent++;
    }
    const hasAlpha = transparent / Math.max(1, samples) > 0.002;

    // Detect a flat, near-uniform border colour. This lets raster logos with
    // an opaque grey/white background be cut out for layered relief.
    let bgR = 255, bgG = 255, bgB = 255, bgUniform = false;
    if (!hasAlpha) {
      const rs = [], gs = [], bs = [];
      const step = Math.max(1, Math.round(tw / 120));
      for (let x = 0; x < tw; x += step) {
        for (const y of [0, th - 1]) {
          const i = (y * tw + x) * 4;
          rs.push(px[i]); gs.push(px[i + 1]); bs.push(px[i + 2]);
        }
      }
      const stepY = Math.max(1, Math.round(th / 120));
      for (let y = 0; y < th; y += stepY) {
        for (const x of [0, tw - 1]) {
          const i = (y * tw + x) * 4;
          rs.push(px[i]); gs.push(px[i + 1]); bs.push(px[i + 2]);
        }
      }
      bgR = medianOf(rs); bgG = medianOf(gs); bgB = medianOf(bs);
      let near = 0;
      for (let i = 0; i < rs.length; i++) {
        const dr = rs[i] - bgR, dg = gs[i] - bgG, db = bs[i] - bgB;
        if (dr * dr + dg * dg + db * db < 30 * 30) near++;
      }
      bgUniform = near / Math.max(1, rs.length) > 0.72;
    }

    let bx0 = 0, by0 = 0, bx1 = tw - 1, by1 = th - 1;
    if (state.proc.crop) {
      if (hasAlpha) {
        let minX = tw, minY = th, maxX = -1, maxY = -1;
        for (let y = 0; y < th; y++) {
          for (let x = 0; x < tw; x++) {
            if (px[(y * tw + x) * 4 + 3] > 8) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX && maxY >= minY) {
          bx0 = minX; by0 = minY; bx1 = maxX; by1 = maxY;
        }
      } else {
        let minX = tw, minY = th, maxX = -1, maxY = -1;
        for (let y = 0; y < th; y++) {
          for (let x = 0; x < tw; x++) {
            const i = (y * tw + x) * 4;
            const dr = px[i] - bgR, dg = px[i + 1] - bgG, db = px[i + 2] - bgB;
            if (dr * dr + dg * dg + db * db > 30 * 30) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX && maxY >= minY && (maxX - minX) > 2 && (maxY - minY) > 2) {
          bx0 = minX; by0 = minY; bx1 = maxX; by1 = maxY;
        }
      }
      const pad = Math.max(2, Math.round(Math.min(bx1 - bx0 + 1, by1 - by0 + 1) * 0.018));
      bx0 = Math.max(0, bx0 - pad); by0 = Math.max(0, by0 - pad);
      bx1 = Math.min(tw - 1, bx1 + pad); by1 = Math.min(th - 1, by1 + pad);
    }
    return {
      tw, th, px, tmp: c, hasAlpha, bgR, bgG, bgB, bgUniform,
      bx: bx0, by: by0, bw: Math.max(2, bx1 - bx0 + 1), bh: Math.max(2, by1 - by0 + 1)
    };
  }

  function histogramPercentile(hist, total, p) {
    const target = total * p;
    let acc = 0;
    for (let i = 0; i < hist.length; i++) {
      acc += hist[i];
      if (acc >= target) return i / 255;
    }
    return 1;
  }

  function dilateMask(mask, w, h, radius) {
    if (radius <= 0) return mask;
    const tmp = new Uint8Array(w * h);
    const out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      let run = 0;
      for (let x = 0; x < w; x++) {
        if (mask[y * w + x]) run = radius;
        if (run > 0) { tmp[y * w + x] = 1; run--; }
      }
      run = 0;
      for (let x = w - 1; x >= 0; x--) {
        if (mask[y * w + x]) run = radius;
        if (run > 0) { tmp[y * w + x] = 1; run--; }
      }
    }
    for (let x = 0; x < w; x++) {
      let run = 0;
      for (let y = 0; y < h; y++) {
        if (tmp[y * w + x]) run = radius;
        if (run > 0) { out[y * w + x] = 1; run--; }
      }
      run = 0;
      for (let y = h - 1; y >= 0; y--) {
        if (tmp[y * w + x]) run = radius;
        if (run > 0) { out[y * w + x] = 1; run--; }
      }
    }
    return out;
  }

  function processLayer(layer) {
    if (!layer || !layer.source) return;
    const a = analyzeSource(layer.source);
    const maxW = 1600, maxH = 900;
    const pscale = Math.min(1, maxW / a.bw, maxH / a.bh);
    const pw = Math.max(4, Math.round(a.bw * pscale));
    const ph = Math.max(4, Math.round(a.bh * pscale));
    const outCanvas = document.createElement('canvas');
    const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
    outCanvas.width = pw;
    outCanvas.height = ph;
    outCtx.clearRect(0, 0, pw, ph);
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(a.tmp, a.bx, a.by, a.bw, a.bh, 0, 0, pw, ph);
    const id = outCtx.getImageData(0, 0, pw, ph);
    const px = id.data;
    const N = pw * ph;
    const luma = new Float32Array(N);
    const alpha = new Float32Array(N);
    const removeBg = state.proc.removeBg && !a.hasAlpha && a.bgUniform;
    const matte = removeBg ? new Float32Array(N) : null;
    const hist = new Uint32Array(256);
    let opaque = 0;
    for (let i = 0; i < N; i++) {
      const r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255;
      const al = px[i * 4 + 3] / 255;
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      luma[i] = l;
      alpha[i] = al;
      if (matte) {
        const dr = px[i * 4] - a.bgR, dg = px[i * 4 + 1] - a.bgG, db = px[i * 4 + 2] - a.bgB;
        matte[i] = smoothstep(10, 32, Math.sqrt(dr * dr + dg * dg + db * db));
      }
      if (al > 0.08) {
        hist[Math.round(l * 255)]++;
        opaque++;
      }
    }

    const cover = new Float32Array(N);
    for (let i = 0; i < N; i++) cover[i] = a.hasAlpha ? alpha[i] : (matte ? matte[i] : 1);

    let lo = 0, hi = 1;
    if (state.proc.autoContrast && opaque > 0) {
      lo = histogramPercentile(hist, opaque, 0.02);
      hi = histogramPercentile(hist, opaque, 0.98);
      if (hi - lo < 0.06) { lo = 0; hi = 1; }
    }

    let saturated = 0;
    const heights = new Float32Array(N);
    const method = state.proc.method;
    const invert = state.proc.invert;
    const contrast = state.proc.contrast;
    const gamma = state.proc.gamma;
    const threshold = state.proc.threshold;

    // Sobel edge magnitude on the cropped source (for photographs / line extraction).
    let edgeMap = null;
    if (method === 'line' && state.proc.edge > 0 && !a.hasAlpha) {
      edgeMap = new Float32Array(N);
      const at = (x, y) => luma[clamp(y, 0, ph - 1) * pw + clamp(x, 0, pw - 1)];
      for (let y = 0; y < ph; y++) {
        for (let x = 0; x < pw; x++) {
          const gx =
            -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) +
            at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1);
          const gy =
            -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) +
            at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1);
          edgeMap[y * pw + x] = clamp(Math.hypot(gx, gy) * 1.7, 0, 1);
        }
      }
    }

    let initialMask = null;
    if (method === 'line') {
      initialMask = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        let l = luma[i];
        if (opaque > 0 && (hi - lo) > 0.01) l = clamp((l - lo) / (hi - lo), 0, 1);
        l = clamp((l - 0.5) * contrast + 0.5, 0, 1);
        l = Math.pow(l, 1 / Math.max(0.25, gamma));
        let ink;
        if (a.hasAlpha) {
          // Alpha is the shape mask for transparent artwork. Inverting it produces
          // a proper negative plaque rather than flattening the whole image.
          ink = invert ? 1 - alpha[i] : alpha[i];
        } else {
          ink = invert ? l : 1 - l;
        }
        if (edgeMap) ink = Math.max(ink, edgeMap[i] * (0.25 + state.proc.edge * 1.9));
        const m = ink >= threshold ? 1 : 0;
        initialMask[i] = m;
      }
      const displayPx = layer.placement.rot === 90 ? ph : pw;
      const pxPerMM = displayPx / Math.max(1, layer.placement.w);
      const targetPx = state.proc.lineWidth * pxPerMM;
      const radius = clamp(Math.round((targetPx - 1.2) / 2), 0, 14);
      const mask = dilateMask(initialMask, pw, ph, radius);
      for (let i = 0; i < N; i++) {
        let m = mask[i];
        if (matte) m *= matte[i];
        heights[i] = m;
        // For transparent line art the dilated mask itself is the visible
        // artwork. Re-clipping to the original alpha would cancel line-width
        // changes; instead expose the expanded strokes to the layer compositor.
        cover[i] = m;
        if (m) saturated++;
      }
    } else {
      const levels = Math.round(state.proc.levels);
      for (let i = 0; i < N; i++) {
        let tone = 1 - luma[i];
        if (invert) tone = 1 - tone;
        tone = clamp((tone - 0.5) * contrast + 0.5, 0, 1);
        tone = Math.pow(tone, 1 / Math.max(0.25, gamma));
        if (a.hasAlpha) tone = alpha[i] * (0.12 + 0.88 * tone);
        if (a.hasAlpha && alpha[i] < 0.01) tone = 0;
        if (matte) tone *= matte[i];
        const q = Math.round(tone * (levels - 1)) / Math.max(1, levels - 1);
        heights[i] = q;
        if (q > 0.001) saturated++;
      }
    }

    const out = outCtx.createImageData(pw, ph);
    const od = out.data;
    for (let i = 0; i < N; i++) {
      const h = heights[i];
      od[i * 4] = 24;
      od[i * 4 + 1] = 23;
      od[i * 4 + 2] = 20;
      od[i * 4 + 3] = Math.round(clamp(h, 0, 1) * 235);
    }
    outCtx.clearRect(0, 0, pw, ph);
    outCtx.putImageData(out, 0, 0);

    layer.pattern = {
      canvas: outCanvas,
      w: pw,
      h: ph,
      heights,
      cover,
      coverage: (saturated / N) * 100,
      hasAlpha: a.hasAlpha
    };
  }

  function processImage() {
    if (!state.layers.length) return;
    for (const layer of state.layers) processLayer(layer);
    const active = activeLayer();
    if (!active) return;
    setActiveLayer(active);
    if (state.placement && state.placement.w < 4) fitPlacement(false);
    if (state.placement) clampPlacement();
    syncUI();
  }

  /* ======================================================================
     2D EDITOR
     ====================================================================== */
  const ed = {
    canvas: el.editorCanvas,
    ctx: el.editorCanvas.getContext('2d'),
    w: 0, h: 0, dpr: 1,
    s: 1, ox: 0, oy: 0,
    padL: 40, padR: 20, padT: 30, padB: 44
  };

  function resizeEditor() {
    const rect = el.editorWrap.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    ed.dpr = Math.min(2, window.devicePixelRatio || 1);
    ed.w = rect.width;
    ed.h = rect.height;
    ed.canvas.width = Math.round(ed.w * ed.dpr);
    ed.canvas.height = Math.round(ed.h * ed.dpr);
    ed.canvas.style.width = ed.w + 'px';
    ed.canvas.style.height = ed.h + 'px';
    ed.ctx.setTransform(ed.dpr, 0, 0, ed.dpr, 0, 0);
    computeView();
    if (el.hudScale) el.hudScale.textContent = ed.s.toFixed(1);
    drawEditor();
  }

  function computeView() {
    const L = state.length;
    const availW = Math.max(20, ed.w - ed.padL - ed.padR);
    const availH = Math.max(20, ed.h - ed.padT - ed.padB);
    ed.s = Math.min(availW / (L + 7), availH / (16 + 7));
    ed.s = Math.max(1, ed.s);
    ed.ox = ed.padL + (availW - L * ed.s) / 2;
    ed.oy = ed.padT + (availH + 16 * ed.s) / 2;
  }

  const X = (x) => ed.ox + x * ed.s;
  const Y = (y) => ed.oy - y * ed.s;
  const MMX = (px) => (px - ed.ox) / ed.s;
  const MMY = (py) => (ed.oy - py) / ed.s;

  function pathRectCut(ctx, x0, y0, x1, y1, cutPx) {
    // screen coords
    const c = cutPx;
    ctx.beginPath();
    ctx.moveTo(x0 + c, y0);
    ctx.lineTo(x1 - c, y0);
    ctx.lineTo(x1, y0 + c);
    ctx.lineTo(x1, y1 - c);
    ctx.lineTo(x1 - c, y1);
    ctx.lineTo(x0 + c, y1);
    ctx.lineTo(x0, y1 - c);
    ctx.lineTo(x0, y0 + c);
    ctx.closePath();
  }

  function drawHatch(ctx, x0, y0, x1, y1, spacing, color, lw) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1;
    const diag = (x1 - x0) + (y1 - y0);
    for (let d = -diag; d < diag; d += spacing) {
      ctx.beginPath();
      ctx.moveTo(x0 + d, y0);
      ctx.lineTo(x0 + d + (y1 - y0), y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHatchedShape(ctx, mk) {
    const x0 = X(Math.min(mk.x, mk.x + mk.w));
    const x1 = X(Math.max(mk.x, mk.x + mk.w));
    const y0 = Y(Math.max(mk.y, mk.y + mk.h));
    const y1 = Y(Math.min(mk.y, mk.y + mk.h));
    const selected = state.selected && state.selected.kind === 'mask' && state.selected.id === mk.id;
    ctx.save();
    ctx.beginPath();
    if (mk.type === 'rect') {
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
    } else {
      ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.5, (x1 - x0) / 2), Math.max(0.5, (y1 - y0) / 2), 0, 0, Math.PI * 2);
    }
    // Knock the relief artwork out visually, then mark the area with a hatch.
    ctx.fillStyle = selected ? 'rgba(232,228,218,.9)' : 'rgba(232,228,218,.82)';
    ctx.fill();
    ctx.clip();
    drawHatch(ctx, x0, y0, x1, y1, 6, selected ? 'rgba(196,73,28,.72)' : 'rgba(196,73,28,.38)', 1);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    if (mk.type === 'rect') {
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
    } else {
      ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.5, (x1 - x0) / 2), Math.max(0.5, (y1 - y0) / 2), 0, 0, Math.PI * 2);
    }
    ctx.strokeStyle = selected ? '#c4491c' : '#171613';
    ctx.lineWidth = selected ? 2 : 1.25;
    ctx.stroke();
    ctx.restore();

    const label = `屏蔽 ${String(mk.id).padStart(2, '0')}`;
    ctx.save();
    ctx.font = '650 7.5px Saira, sans-serif';
    ctx.letterSpacing = '0.08em';
    const tw = ctx.measureText(label).width;
    const lx = clamp(x0 + 5, 4, ed.w - tw - 10);
    const ly = clamp(y0 + 13, 12, ed.h - 5);
    ctx.fillStyle = selected ? '#c4491c' : 'rgba(243,239,230,.94)';
    ctx.fillRect(lx - 3, ly - 9, tw + 6, 12);
    ctx.fillStyle = selected ? '#fff9ef' : '#171613';
    ctx.fillText(label, lx, ly);
    ctx.restore();

    if (selected) {
      const handles = [
        [x0, y0], [x1, y0], [x0, y1], [x1, y1]
      ];
      for (const hp of handles) drawHandle(ctx, hp[0], hp[1], true);
    }
  }

  function drawHandle(ctx, x, y, accent) {
    ctx.save();
    ctx.fillStyle = accent ? '#c4491c' : '#f3efe6';
    ctx.strokeStyle = '#171613';
    ctx.lineWidth = 1;
    ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
    ctx.strokeRect(x - 3.5, y - 3.5, 7, 7);
    ctx.restore();
  }

  function traceTopFacePath(ctx) {
    const L = state.length;
    ctx.beginPath();
    ctx.rect(X(TOP_X0), Y(TOP_Y1), (TOP_X1(L) - TOP_X0) * ed.s, (TOP_Y1 - TOP_Y0) * ed.s);
    for (const hx of [HOLE_X, L - HOLE_X]) {
      const cx = X(hx), cy = Y(HOLE_Y), r = HOLE_R * ed.s;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    return 'evenodd';
  }

  function traceFramePath(ctx) {
    const f = getFrameBounds();
    if (frameIsFull()) {
      const L = state.length;
      ctx.beginPath();
      ctx.rect(X(TOP_X0), Y(TOP_Y1), (TOP_X1(L) - TOP_X0) * ed.s, (TOP_Y1 - TOP_Y0) * ed.s);
      for (const hx of [HOLE_X, L - HOLE_X]) {
        const cx = X(hx), cy = Y(HOLE_Y), r = FRAME_R * ed.s;
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      return 'evenodd';
    }
    const N = 72;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const y = lerp(f.y0, f.y1, i / N);
      const side = frameSideAt(y);
      if (i === 0) ctx.moveTo(X(side.x0), Y(y));
      else ctx.lineTo(X(side.x0), Y(y));
    }
    for (let i = N; i >= 0; i--) {
      const y = lerp(f.y0, f.y1, i / N);
      const side = frameSideAt(y);
      ctx.lineTo(X(side.x1), Y(y));
    }
    ctx.closePath();
    return null;
  }

  function paintPattern(ctx, layer, r) {
    const p = layer.pattern;
    if (!p) return;
    const ix0 = X(r.x0), ix1 = X(r.x1), iy0 = Y(r.y1), iy1 = Y(r.y0);
    ctx.imageSmoothingQuality = 'high';
    if (layer.placement.rot === 90) {
      ctx.translate((ix0 + ix1) / 2, (iy0 + iy1) / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(p.canvas, -(iy1 - iy0) / 2, -(ix1 - ix0) / 2, iy1 - iy0, ix1 - ix0);
    } else {
      ctx.drawImage(p.canvas, ix0, iy0, ix1 - ix0, iy1 - iy0);
    }
  }

  function drawFrameGuide(ctx) {
    const L = state.length;
    ctx.save();
    if (frameIsFull()) {
      ctx.strokeStyle = 'rgba(23,22,19,.85)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(X(TOP_X0), Y(TOP_Y1), (TOP_X1(L) - TOP_X0) * ed.s, (TOP_Y1 - TOP_Y0) * ed.s);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(23,22,19,.52)';
      ctx.lineWidth = 1;
      for (const hx of [HOLE_X, L - HOLE_X]) {
        ctx.beginPath();
        ctx.arc(X(hx), Y(HOLE_Y), FRAME_R * ed.s, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      traceFramePath(ctx);
      ctx.strokeStyle = 'rgba(243,239,230,.92)';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      traceFramePath(ctx);
      ctx.strokeStyle = '#171613';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawEditor() {
    if (!ed.ctx || ed.w < 2) return;
    const ctx = ed.ctx;
    const L = state.length;
    ctx.clearRect(0, 0, ed.w, ed.h);

    // Top ruler zone + left ruler zone
    ctx.save();
    ctx.fillStyle = 'rgba(239,235,226,.55)';
    ctx.fillRect(0, 0, ed.w, ed.padT - 8);
    ctx.fillRect(0, 0, ed.padL - 14, ed.h);
    ctx.restore();

    const bx0 = X(0), bx1 = X(L), by0 = Y(16), by1 = Y(0);
    const cut = Math.max(2, 1.15 * ed.s);

    // Base ground / shadow (hard offset)
    ctx.save();
    ctx.fillStyle = 'rgba(23,22,19,.10)';
    pathRectCut(ctx, bx0 + 4, by0 + 4, bx1 + 4, by1 + 4, cut);
    ctx.fill();
    ctx.restore();

    // Footprint
    ctx.save();
    pathRectCut(ctx, bx0, by0, bx1, by1, cut);
    ctx.fillStyle = '#e7e2d8';
    ctx.fill();
    ctx.strokeStyle = '#171613';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // Grid clipped to footprint
    ctx.save();
    pathRectCut(ctx, bx0, by0, bx1, by1, cut);
    ctx.clip();
    const stepMM = ed.s < 4.6 ? 5 : 1;
    for (let x = 0; x <= L; x += stepMM) {
      const major = x % 10 === 0;
      ctx.strokeStyle = major ? 'rgba(23,22,19,.14)' : 'rgba(23,22,19,.055)';
      ctx.lineWidth = major ? 1 : 0.7;
      ctx.beginPath(); ctx.moveTo(X(x), by0); ctx.lineTo(X(x), by1); ctx.stroke();
    }
    for (let y = 0; y <= 16; y += stepMM) {
      const major = y % 5 === 0;
      ctx.strokeStyle = major ? 'rgba(23,22,19,.14)' : 'rgba(23,22,19,.055)';
      ctx.lineWidth = major ? 1 : 0.7;
      ctx.beginPath(); ctx.moveTo(bx0, Y(y)); ctx.lineTo(bx1, Y(y)); ctx.stroke();
    }
    ctx.restore();

    // Top face
    ctx.save();
    const tx0 = X(TOP_X0), tx1 = X(TOP_X1(L)), ty0 = Y(TOP_Y1), ty1 = Y(TOP_Y0);
    ctx.fillStyle = '#f2eee5';
    ctx.fillRect(tx0, ty0, tx1 - tx0, ty1 - ty0);
    ctx.strokeStyle = 'rgba(23,22,19,.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx0, ty0, tx1 - tx0, ty1 - ty0);
    ctx.restore();

    // Chamfer guide lines at the two ends
    ctx.save();
    ctx.strokeStyle = 'rgba(23,22,19,.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X(0), Y(4)); ctx.lineTo(X(1), Y(2));
    ctx.moveTo(X(0), Y(12)); ctx.lineTo(X(1), Y(14));
    ctx.moveTo(X(L), Y(4)); ctx.lineTo(X(L - 1), Y(2));
    ctx.moveTo(X(L), Y(12)); ctx.lineTo(X(L - 1), Y(14));
    ctx.stroke();
    ctx.restore();

    // Hole masks
    const holes = [HOLE_X, L - HOLE_X];
    for (const hx of holes) {
      const cx = X(hx), cy = Y(HOLE_Y);
      const ro = HOLE_R * ed.s, ri = HOLE_INNER_R * ed.s;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, ro, 0, Math.PI * 2);
      ctx.fillStyle = '#ded9ce'; ctx.fill();
      ctx.clip();
      drawHatch(ctx, cx - ro, cy - ro, cx + ro, cy + ro, 5, 'rgba(23,22,19,.35)', 0.9);
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, ro, 0, Math.PI * 2);
      ctx.strokeStyle = '#171613'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2);
      ctx.fillStyle = '#e7e2d8'; ctx.fill();
      ctx.strokeStyle = 'rgba(23,22,19,.8)'; ctx.lineWidth = 1; ctx.stroke();
      // cross
      ctx.strokeStyle = 'rgba(23,22,19,.35)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(cx + 3, cy); ctx.moveTo(cx, cy - 3); ctx.lineTo(cx, cy + 3); ctx.stroke();
      ctx.restore();
    }

    // Multi-layer preview. Back-to-front order, transparent pixels let lower
    // layers show through. Only the active layer gets a border and handle.
    if (state.layers.length) {
      const active = activeLayer();
      for (let i = state.layers.length - 1; i >= 0; i--) {
        const layer = state.layers[i];
        if (!layer.pattern) continue;
        const r = layerPlacementRect(layer);
        const isActive = layer === active;

        ctx.save();
        traceTopFacePath(ctx);
        ctx.clip('evenodd');
        ctx.globalAlpha = isActive ? 0.14 : 0.08;
        paintPattern(ctx, layer, r);
        ctx.restore();

        ctx.save();
        traceTopFacePath(ctx);
        ctx.clip('evenodd');
        const rule = traceFramePath(ctx);
        ctx.clip(rule || 'nonzero');
        ctx.globalAlpha = isActive ? 0.97 : 0.82;
        paintPattern(ctx, layer, r);
        ctx.restore();
      }

      if (active && active.pattern) {
        const r = layerPlacementRect(active);
        const ix0 = X(r.x0), ix1 = X(r.x1), iy0 = Y(r.y1), iy1 = Y(r.y0);
        const selected = !state.selected || state.selected.kind === 'image';
        ctx.save();
        ctx.strokeStyle = selected ? 'rgba(196,73,28,.55)' : 'rgba(23,22,19,.28)';
        ctx.lineWidth = selected ? 1.2 : 1;
        ctx.setLineDash(selected ? [5, 5] : [4, 5]);
        ctx.strokeRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
        ctx.setLineDash([]);
        if (selected) drawHandle(ctx, ix1, iy1, true);
        ctx.restore();

        const index = state.layers.indexOf(active) + 1;
        const label = `${state.layers.length > 1 ? `图${index} · ` : ''}图案 ${fmt(r.w, 1)} × ${fmt(r.h, 1)} mm`;
        ctx.save();
        ctx.font = '650 7.5px Saira, sans-serif';
        ctx.letterSpacing = '0.05em';
        const lw = ctx.measureText(label).width;
        let lxp = clamp(ix0, 4, ed.w - lw - 8);
        let lyp = iy0 - 7;
        if (lyp < 20) lyp = iy1 + 13;
        ctx.fillStyle = 'rgba(243,239,230,.92)';
        ctx.fillRect(lxp - 2, lyp - 8, lw + 4, 11);
        ctx.fillStyle = selected ? '#c4491c' : '#171613';
        ctx.fillText(label, lxp, lyp);
        ctx.restore();
      }
    }

    // Masks above image
    for (const mk of state.masks) drawHatchedShape(ctx, mk);

    // Relief frame stays visible above the image and mask overlays.
    drawFrameGuide(ctx);

    // Rulers
    drawRulers(ctx, L);

    // Edge marks
    drawEdgeMarks(ctx);
  }

  function drawRulers(ctx, L) {
    const bx0 = X(0), bx1 = X(L);
    const topY = ed.oy - 16 * ed.s - 11;
    ctx.save();
    ctx.strokeStyle = '#171613';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx0, topY); ctx.lineTo(bx1, topY); ctx.stroke();
    const step = ed.s < 5 ? 20 : 10;
    ctx.font = '600 7.5px Saira, sans-serif';
    ctx.fillStyle = '#171613';
    ctx.textAlign = 'center';
    for (let x = 0; x <= L; x += step) {
      const px = X(x);
      ctx.beginPath(); ctx.moveTo(px, topY); ctx.lineTo(px, topY - (x % 20 === 0 ? 5 : 3)); ctx.stroke();
      ctx.fillText(String(x), px, topY - 8);
    }
    ctx.textAlign = 'left';

    const leftX = bx0 - 12;
    const by0 = Y(16), by1 = Y(0);
    ctx.beginPath(); ctx.moveTo(leftX, by0); ctx.lineTo(leftX, by1); ctx.stroke();
    ctx.textAlign = 'right';
    for (let y = 0; y <= 16; y += 4) {
      const py = Y(y);
      ctx.beginPath(); ctx.moveTo(leftX, py); ctx.lineTo(leftX + 4, py); ctx.stroke();
      ctx.fillText(String(y), leftX - 4, py + 2.5);
    }
    ctx.textAlign = 'left';

    // bottom dimension
    const dy = by1 + 23;
    ctx.strokeStyle = 'rgba(23,22,19,.72)';
    ctx.beginPath();
    ctx.moveTo(bx0, dy); ctx.lineTo(bx1, dy);
    ctx.moveTo(bx0, dy - 4); ctx.lineTo(bx0, dy + 4);
    ctx.moveTo(bx1, dy - 4); ctx.lineTo(bx1, dy + 4);
    ctx.stroke();
    ctx.font = '700 8px Saira, sans-serif';
    ctx.fillStyle = '#171613';
    ctx.textAlign = 'center';
    const dimLabel = `${fmt(L, 1)} mm`;
    const tw = ctx.measureText(dimLabel).width;
    ctx.fillStyle = '#e8e4da';
    ctx.fillRect((bx0 + bx1) / 2 - tw / 2 - 4, dy - 6, tw + 8, 12);
    ctx.fillStyle = '#171613';
    ctx.fillText(dimLabel, (bx0 + bx1) / 2, dy + 3);
    ctx.textAlign = 'left';

    // right width dimension
    const dx = bx1 + 15;
    ctx.strokeStyle = 'rgba(23,22,19,.5)';
    ctx.beginPath(); ctx.moveTo(dx, by0); ctx.lineTo(dx, by1); ctx.stroke();
    ctx.save();
    ctx.translate(dx + 9, (by0 + by1) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '650 7px Saira, sans-serif';
    ctx.fillStyle = 'rgba(23,22,19,.7)';
    ctx.textAlign = 'center';
    ctx.fillText('16.0 mm', 0, 0);
    ctx.restore();
  }

  function drawEdgeMarks(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(23,22,19,.4)';
    ctx.lineWidth = 1;
    const m = 7, l = 10;
    const corners = [[7, 7, 1, 1], [ed.w - 7, 7, -1, 1], [7, ed.h - 7, 1, -1], [ed.w - 7, ed.h - 7, -1, -1]];
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x, y + sy * l);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * l, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function editorPoint(ev) {
    const rect = ed.canvas.getBoundingClientRect();
    return { px: ev.clientX - rect.left, py: ev.clientY - rect.top };
  }

  function inRectMM(mx, my, r) {
    return mx >= r.x0 && mx <= r.x1 && my >= r.y0 && my <= r.y1;
  }

  function hitMask(mx, my) {
    for (let i = state.masks.length - 1; i >= 0; i--) {
      const mk = state.masks[i];
      const x0 = Math.min(mk.x, mk.x + mk.w), x1 = Math.max(mk.x, mk.x + mk.w);
      const y0 = Math.min(mk.y, mk.y + mk.h), y1 = Math.max(mk.y, mk.y + mk.h);
      if (mk.type === 'rect') {
        if (mx >= x0 && mx <= x1 && my >= y0 && my <= y1) return mk;
      } else {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        const rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
        if (((mx - cx) / rx) ** 2 + ((my - cy) / ry) ** 2 <= 1) return mk;
      }
    }
    return null;
  }

  function nearImageHandle(px, py) {
    if (!state.pattern) return false;
    if (state.selected && state.selected.kind !== 'image') return false;
    const r = getPlacementRect();
    const hx = X(r.x1), hy = Y(r.y0);
    return Math.hypot(px - hx, py - hy) < 11;
  }

  function maskHandleHit(px, py) {
    if (!state.selected || state.selected.kind !== 'mask') return null;
    const mk = state.masks.find((m) => m.id === state.selected.id);
    if (!mk) return null;
    const x0 = X(Math.min(mk.x, mk.x + mk.w)), x1 = X(Math.max(mk.x, mk.x + mk.w));
    const y0 = Y(Math.max(mk.y, mk.y + mk.h)), y1 = Y(Math.min(mk.y, mk.y + mk.h));
    const corners = [
      { id: 'tl', x: x0, y: y0 }, { id: 'tr', x: x1, y: y0 },
      { id: 'bl', x: x0, y: y1 }, { id: 'br', x: x1, y: y1 }
    ];
    for (const c of corners) if (Math.hypot(px - c.x, py - c.y) < 10) return { corner: c.id, mk };
    return null;
  }

  function updateCoord(px, py) {
    const mx = clamp(MMX(px), 0, state.length);
    const my = clamp(MMY(py), 0, 16);
    state.hoverMM.x = mx;
    state.hoverMM.y = my;
    el.hudX.textContent = fmt(mx, 1);
    el.hudY.textContent = fmt(my, 1);
  }

  function setCursor(cursor) { ed.canvas.style.cursor = cursor; }

  function onEditorPointerDown(ev) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    ed.canvas.setPointerCapture(ev.pointerId);
    state.pointerActive = true;
    const p = editorPoint(ev);
    const mx = MMX(p.px), my = MMY(p.py);

    if (state.tool === 'rect' || state.tool === 'ellipse') {
      const mk = {
        id: ++maskSeq,
        type: state.tool,
        x: mx, y: my, w: 0, h: 0, enabled: true
      };
      state.masks.push(mk);
      state.selected = { kind: 'mask', id: mk.id };
      state.dragging = { kind: 'newmask', mk, startX: mx, startY: my };
      state.tool = 'select';
      syncToolButtons();
      syncMaskList();
      drawEditor();
      return;
    }

    const mh = maskHandleHit(p.px, p.py);
    if (mh) {
      state.dragging = { kind: 'maskresize', mk: mh.mk, corner: mh.corner };
      setCursor('nwse-resize');
      return;
    }
    const hit = hitMask(mx, my);
    if (hit) {
      state.selected = { kind: 'mask', id: hit.id };
      state.dragging = { kind: 'maskmove', mk: hit, offX: mx - hit.x, offY: my - hit.y };
      syncUI();
      syncMaskList();
      drawEditor();
      return;
    }
    if (nearImageHandle(p.px, p.py)) {
      state.selected = { kind: 'image' };
      state.dragging = { kind: 'imageresize', cx: state.placement.x, cy: state.placement.y };
      syncUI();
      syncMaskList();
      return;
    }
    const hitLayer = layerAtPoint(mx, my);
    if (hitLayer) {
      if (hitLayer !== activeLayer()) {
        setActiveLayer(hitLayer);
        syncUI();
        updatePresetUI();
        renderLayerDock();
        syncMaskList();
      }
      state.selected = { kind: 'image' };
      state.dragging = { kind: 'imagemove', offX: mx - hitLayer.placement.x, offY: my - hitLayer.placement.y };
      drawEditor();
      return;
    }
    state.selected = null;
    syncUI();
    syncMaskList();
    drawEditor();
  }

  function onEditorPointerMove(ev) {
    const p = editorPoint(ev);
    updateCoord(p.px, p.py);
    const mx = MMX(p.px), my = MMY(p.py);

    if (!state.dragging) {
      if (state.tool !== 'select') { setCursor('crosshair'); return; }
      if (maskHandleHit(p.px, p.py) || nearImageHandle(p.px, p.py)) setCursor('nwse-resize');
      else if (hitMask(mx, my)) setCursor('move');
      else if (layerAtPoint(mx, my)) setCursor('move');
      else setCursor('crosshair');
      return;
    }

    const d = state.dragging;
    if (d.kind === 'newmask') {
      const cx = clamp(mx, 0, state.length);
      const cy = clamp(my, 0, 16);
      const sx = clamp(d.startX, 0, state.length);
      const sy = clamp(d.startY, 0, 16);
      d.mk.x = Math.min(sx, cx);
      d.mk.y = Math.min(sy, cy);
      d.mk.w = Math.abs(cx - sx);
      d.mk.h = Math.abs(cy - sy);
      drawEditor();
      return;
    }
    if (d.kind === 'maskmove') {
      const mk = d.mk;
      const w = mk.w, h = mk.h;
      mk.x = clamp(mx - d.offX, -2, state.length - w + 2);
      mk.y = clamp(my - d.offY, -2, 16 - h + 2);
      drawEditor();
      scheduleBuild(30, true);
      return;
    }
    if (d.kind === 'maskresize') {
      const mk = d.mk;
      let x0 = Math.min(mk.x, mk.x + mk.w), x1 = Math.max(mk.x, mk.x + mk.w);
      let y0 = Math.min(mk.y, mk.y + mk.h), y1 = Math.max(mk.y, mk.y + mk.h);
      if (d.corner === 'tl') { x0 = clamp(mx, 0, state.length); y0 = clamp(my, 0, 16); }
      if (d.corner === 'tr') { x1 = clamp(mx, 0, state.length); y0 = clamp(my, 0, 16); }
      if (d.corner === 'bl') { x0 = clamp(mx, 0, state.length); y1 = clamp(my, 0, 16); }
      if (d.corner === 'br') { x1 = clamp(mx, 0, state.length); y1 = clamp(my, 0, 16); }
      mk.x = Math.min(x0, x1); mk.y = Math.min(y0, y1);
      mk.w = Math.max(0.8, Math.abs(x1 - x0)); mk.h = Math.max(0.8, Math.abs(y1 - y0));
      drawEditor();
      scheduleBuild(30, true);
      return;
    }
    if (d.kind === 'imagemove') {
      state.placement.x = mx - d.offX;
      state.placement.y = my - d.offY;
      clampPlacement();
      syncUI();
      drawEditor();
      scheduleBuild(35, true);
      return;
    }
    if (d.kind === 'imageresize') {
      const aspect = displayAspect();
      const wFromX = 2 * (mx - d.cx);
      const wFromY = 2 * (d.cy - my) * aspect;
      let w = Math.max(wFromX, wFromY);
      w = clamp(w, 2, maxImageWidth());
      state.placement.w = w;
      clampPlacement();
      syncUI();
      drawEditor();
      scheduleBuild(35, true);
    }
  }

  function onEditorPointerUp(ev) {
    if (!state.dragging) {
      state.pointerActive = false;
      return;
    }
    const d = state.dragging;
    if (d.kind === 'newmask') {
      if (d.mk.w < 1 || d.mk.h < 1) {
        state.masks = state.masks.filter((m) => m.id !== d.mk.id);
        state.selected = { kind: 'image' };
      } else {
        state.selected = { kind: 'mask', id: d.mk.id };
        toast('MASK', `已添加${d.mk.type === 'rect' ? '矩形' : '椭圆'}屏蔽区 ${String(d.mk.id).padStart(2, '0')}`);
      }
    }
    state.dragging = null;
    state.pointerActive = false;
    syncUI();
    syncMaskList();
    drawEditor();
    scheduleBuild(0);
    if (ev && ed.canvas.hasPointerCapture(ev.pointerId)) ed.canvas.releasePointerCapture(ev.pointerId);
  }

  function cancelMaskDraw() {
    if (state.dragging && state.dragging.kind === 'newmask') {
      state.masks = state.masks.filter((m) => m.id !== state.dragging.mk.id);
      state.dragging = null;
      state.selected = { kind: 'image' };
      syncUI(); drawEditor();
    }
  }

  /* ======================================================================
     THREE.JS PREVIEW
     ====================================================================== */
  const three = {
    ready: false,
    renderer: null,
    scene: null,
    camera: null,
    group: null,
    baseMesh: null,
    reliefMesh: null,
    edges: null,
    ground: null,
    grid: null,
    key: null,
    fill: null,
    rim: null,
    baseMat: null,
    reliefMat: null,
    edgeMat: null,
    orbit: { theta: -0.98, elev: 0.56, radius: 260, target: null },
    view: 'iso',
    lastLength: 0,
    lastMaxZ: 0,
    dirty: true,
    pointers: new Map(),
    pinch: null
  };

  function initThree() {
    try {
      if (!window.THREE) throw new Error('Three.js not available');
      const canvas = el.threeCanvas;
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0xd6d1c6, 1);
      three.renderer = renderer;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xd6d1c6);
      three.scene = scene;

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 5000);
      camera.up.set(0, 0, 1);
      three.camera = camera;

      three.orbit.target = new THREE.Vector3(state.length / 2, 8, 3.1);

      const amb = new THREE.HemisphereLight(0xfff8ed, 0x4f4b44, 0.44);
      scene.add(amb);

      const key = new THREE.DirectionalLight(0xfff8ee, 2.7);
      key.position.set(state.length * 0.42, -state.length * 0.62, 102);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.03;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 700;
      scene.add(key);
      scene.add(key.target);
      three.key = key;

      const fill = new THREE.DirectionalLight(0xc1d0d5, 0.62);
      fill.position.set(-state.length * 0.7, state.length * 0.4, 75);
      scene.add(fill);
      three.fill = fill;

      const rim = new THREE.DirectionalLight(0xfff1dc, 0.92);
      rim.position.set(-60, -120, 110);
      scene.add(rim);
      three.rim = rim;

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(2200, 1400),
        new THREE.MeshStandardMaterial({ color: 0xc9c3b7, roughness: 1, metalness: 0 })
      );
      ground.position.z = -0.55;
      ground.receiveShadow = true;
      scene.add(ground);
      three.ground = ground;

      const grid = new THREE.GridHelper(520, 52, 0x1a1916, 0x1a1916);
      grid.rotation.x = Math.PI / 2;
      grid.position.z = -0.45;
      grid.material.transparent = true;
      grid.material.opacity = 0.12;
      grid.material.depthWrite = false;
      scene.add(grid);
      three.grid = grid;

      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1000, 700),
        new THREE.ShadowMaterial({ color: 0x171613, opacity: 0.28 })
      );
      shadowPlane.position.z = -0.4;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      three.group = new THREE.Group();
      scene.add(three.group);

      three.baseMat = new THREE.MeshStandardMaterial({
        color: 0x76746e, roughness: 0.6, metalness: 0.16, flatShading: true
      });
      three.reliefMat = new THREE.MeshStandardMaterial({
        color: 0x807d76, roughness: 0.53, metalness: 0.14, flatShading: false,
        polygonOffset: true, polygonOffsetFactor: -0.2, polygonOffsetUnits: -0.2
      });
      three.edgeMat = new THREE.LineBasicMaterial({ color: 0x171613, transparent: true, opacity: 0.3 });

      three.ready = true;
      bindThreeEvents();
      resizeThree();
      frameView(true);
      animateThree();
    } catch (e) {
      console.error(e);
      el.previewFail.classList.add('show');
      three.ready = false;
    }
  }

  function resizeThree() {
    if (!three.ready) return;
    const rect = el.previewWrap.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    three.renderer.setSize(rect.width, rect.height, false);
    three.camera.aspect = rect.width / rect.height;
    three.camera.updateProjectionMatrix();
    invalidateThree();
  }

  function fitRadius(zoomFactor) {
    if (!three.camera) return 250;
    const rect = el.previewWrap.getBoundingClientRect();
    const aspect = Math.max(0.35, rect.width / Math.max(1, rect.height));
    const vfov = (three.camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const minHalf = Math.min(vfov, hfov) / 2;
    const radius = 0.5 * Math.hypot(state.length, 16, 8);
    const wide = aspect > 1.2 ? 0.9 : 1.0;
    return (radius / Math.max(0.12, Math.sin(minHalf))) * wide * (zoomFactor == null ? 1.0 : zoomFactor);
  }

  function viewZoom(view) {
    return view === 'top' ? 1.12 : view === 'side' ? 1.03 : 0.98;
  }

  function placeCameraAt(radius) {
    const o = three.orbit;
    const cp = Math.cos(o.elev);
    three.camera.position.set(
      o.target.x + radius * cp * Math.cos(o.theta),
      o.target.y + radius * cp * Math.sin(o.theta),
      o.target.z + radius * Math.sin(o.elev)
    );
    three.camera.lookAt(o.target);
    three.camera.updateMatrixWorld(true);
    three.camera.updateProjectionMatrix();
  }

  function fitCameraToView() {
    if (!three.ready) return;
    const o = three.orbit;
    o.target.set(state.length / 2, 8, 3.0);
    const maxZ = totalHeightMm();
    const corners = [];
    for (const x of [0, state.length]) {
      for (const y of [0, 16]) {
        for (const z of [0, maxZ]) corners.push(new THREE.Vector3(x, y, z));
      }
    }
    let radius = fitRadius(viewZoom(three.view || 'iso'));
    const fill = 0.98;
    for (let i = 0; i < 7; i++) {
      placeCameraAt(radius);
      let extent = 0;
      for (const c of corners) {
        const p = c.clone().project(three.camera);
        extent = Math.max(extent, Math.abs(p.x), Math.abs(p.y));
      }
      if (!Number.isFinite(extent) || extent < 0.001) break;
      radius *= Math.pow(extent / fill, 0.92);
      radius = clamp(radius, 20, 3200);
      if (Math.abs(extent - fill) < 0.015) break;
    }
    o.radius = radius;
    applyCamera();
  }

  function frameView(resetAngles) {
    if (!three.ready) return;
    three.orbit.target.set(state.length / 2, 8, 3.0);
    if (resetAngles) {
      three.orbit.theta = -0.98;
      three.orbit.elev = 0.56;
      three.view = 'iso';
    }
    fitCameraToView();
    setViewActive(three.view || 'iso');
  }

  function applyCamera() {
    if (!three.ready) return;
    const o = three.orbit;
    const cp = Math.cos(o.elev);
    three.camera.position.set(
      o.target.x + o.radius * cp * Math.cos(o.theta),
      o.target.y + o.radius * cp * Math.sin(o.theta),
      o.target.z + o.radius * Math.sin(o.elev)
    );
    three.camera.lookAt(o.target);
    invalidateThree();
  }

  function invalidateThree() { three.dirty = true; }

  function animateThree() {
    if (!three.ready) return;
    if (three.dirty) {
      three.dirty = false;
      three.renderer.render(three.scene, three.camera);
    }
    requestAnimationFrame(animateThree);
  }

  function setViewActive(view) {
    three.view = view || '';
    $$('.view-buttons button').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  }

  function updateThreeMesh(data) {
    if (!three.ready) return;
    const g = three.group;
    if (three.baseMesh) { g.remove(three.baseMesh); three.baseMesh.geometry.dispose(); three.baseMesh = null; }
    if (three.reliefMesh) { g.remove(three.reliefMesh); three.reliefMesh.geometry.dispose(); three.reliefMesh = null; }
    if (three.edges) { g.remove(three.edges); three.edges.geometry.dispose(); three.edges = null; }

    const baseGeo = new THREE.BufferGeometry();
    baseGeo.setAttribute('position', new THREE.BufferAttribute(data.basePos, 3));
    baseGeo.computeVertexNormals();
    const baseMesh = new THREE.Mesh(baseGeo, three.baseMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    g.add(baseMesh);
    three.baseMesh = baseMesh;

    const reliefGeo = new THREE.BufferGeometry();
    reliefGeo.setAttribute('position', new THREE.BufferAttribute(data.reliefPos, 3));
    reliefGeo.setIndex(new THREE.BufferAttribute(data.reliefIdx, 1));
    reliefGeo.computeVertexNormals();
    const reliefMesh = new THREE.Mesh(reliefGeo, three.reliefMat);
    reliefMesh.castShadow = true;
    reliefMesh.receiveShadow = true;
    g.add(reliefMesh);
    three.reliefMesh = reliefMesh;

    const edgeGeo = new THREE.EdgesGeometry(baseGeo, 34);
    const edges = new THREE.LineSegments(edgeGeo, three.edgeMat);
    g.add(edges);
    three.edges = edges;

    const key = three.key;
    if (key) {
      key.position.set(state.length * 0.42, -state.length * 0.62, 102);
      key.target.position.set(state.length / 2, 8, 2);
      key.target.updateMatrixWorld();
      const sc = key.shadow.camera;
      const span = state.length * 0.72 + 50;
      sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span;
      sc.near = 1; sc.far = 800;
      sc.updateProjectionMatrix();
    }
    three.orbit.target.set(state.length / 2, 8, 3.0);
    const maxZ = totalHeightMm();
    if (three.lastLength !== state.length || three.lastMaxZ !== maxZ) {
      three.lastLength = state.length;
      three.lastMaxZ = maxZ;
      fitCameraToView();
    } else {
      applyCamera();
    }
  }

  function bindThreeEvents() {
    const canvas = el.threeCanvas;
    canvas.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      canvas.setPointerCapture(ev.pointerId);
      three.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (three.pointers.size === 2) {
        const pts = [...three.pointers.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        three.pinch = { dist: Math.max(1, d), radius: three.orbit.radius };
      } else {
        three.drag = { x: ev.clientX, y: ev.clientY, theta: three.orbit.theta, elev: three.orbit.elev, target: three.orbit.target.clone(), pan: ev.button === 2 || ev.shiftKey };
      }
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!three.pointers.has(ev.pointerId)) return;
      three.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (three.pointers.size === 2 && three.pinch) {
        const pts = [...three.pointers.values()];
        const d = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        three.orbit.radius = clamp(three.pinch.radius * three.pinch.dist / d, 20, 3000);
        applyCamera();
        return;
      }
      const drag = three.drag;
      if (!drag) return;
      const dx = ev.clientX - drag.x;
      const dy = ev.clientY - drag.y;
      if (drag.pan) {
        const right = new THREE.Vector3().setFromMatrixColumn(three.camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(three.camera.matrix, 1);
        const scale = three.orbit.radius * 0.0017;
        three.orbit.target.copy(drag.target).addScaledVector(right, -dx * scale).addScaledVector(up, dy * scale);
      } else {
        three.orbit.theta = drag.theta - dx * 0.0072;
        three.orbit.elev = clamp(drag.elev + dy * 0.0062, -0.18, 1.54);
        setViewActive('');
      }
      applyCamera();
    });
    const end = (ev) => {
      three.pointers.delete(ev.pointerId);
      if (three.pointers.size < 2) three.pinch = null;
      if (three.pointers.size === 0) {
        three.drag = null;
        canvas.style.cursor = 'grab';
      }
      if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId);
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const k = Math.exp(clamp(ev.deltaY, -180, 180) * 0.0013);
      three.orbit.radius = clamp(three.orbit.radius * k, 20, 3000);
      applyCamera();
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('dblclick', () => frameView(true));
    $$('.view-buttons button').forEach((b) => {
      b.addEventListener('click', () => {
        const v = b.dataset.view;
        if (v === 'iso') { three.orbit.theta = -0.98; three.orbit.elev = 0.56; }
        if (v === 'top') { three.orbit.theta = -Math.PI / 2; three.orbit.elev = 1.45; }
        if (v === 'side') { three.orbit.theta = -Math.PI / 2; three.orbit.elev = 0.035; }
        setViewActive(v);
        fitCameraToView();
      });
    });
    let previewResizeTimer = 0;
    new ResizeObserver(() => {
      resizeThree();
      window.clearTimeout(previewResizeTimer);
      previewResizeTimer = window.setTimeout(() => {
        if (three.ready) frameView(false);
      }, 110);
    }).observe(el.previewWrap);
  }

  /* ======================================================================
     BUILD ORCHESTRATION
     ====================================================================== */
  function scheduleBuild(delay, draft) {
    window.clearTimeout(buildTimer);
    window.clearTimeout(finalBuildTimer);
    const wantDraft = !!draft;
    if (el.previewWrap) el.previewWrap.classList.toggle('is-busy', !wantDraft);
    buildTimer = window.setTimeout(() => {
      rebuild(wantDraft);
      if (wantDraft) {
        finalBuildTimer = window.setTimeout(() => {
          if (!state.dragging) rebuild(false);
        }, 260);
      }
    }, delay == null ? 30 : delay);
  }

  function rebuild(draft) {
    if (!state.pattern) return;
    if (isBuilding) return;
    isBuilding = true;
    const grid = draft ? Math.max(state.grid, 0.3) : state.grid;
    try {
      meshData = buildMeshData(grid);
      updateThreeMesh(meshData);
      updateStats(meshData);
    } catch (e) {
      console.error(e);
      toast('ERROR', '网格生成失败：' + e.message);
    }
    isBuilding = false;
    if (el.previewWrap) el.previewWrap.classList.remove('is-busy');
    drawEditor();
  }

  function updateStats(data) {
    const tris = data ? data.totalTris : 0;
    const size = data ? estimateSTLSize(tris) : 0;
    el.headTris.textContent = data ? fmtInt(tris) : '—';
    el.roTris.textContent = data ? fmtInt(tris) : '—';
    el.footSize.textContent = data ? (size > 1024 * 1024 ? (size / 1024 / 1024).toFixed(2) + ' MB' : Math.round(size / 1024) + ' KB') : '—';
    el.roH.textContent = fmt(totalHeightMm(), 2);
    el.roL.textContent = fmt(state.length, 1);
    el.footPart.innerHTML = `M-LOK COVER / 0${state.lengthKey} <em>${fmt(state.length, 0)} × 16 × 6 mm</em>`;
    if (data && el.precisionEff) {
      const capped = data.grid > data.requestedGrid + 0.0006;
      el.precisionEff.textContent = capped
        ? `图案区域 ${fmt(data.grid, 3)} mm · 自动限面`
        : `图案区域 ${fmt(data.grid, 3)} mm`;
      el.precisionEff.classList.toggle('capped', capped);
      el.stageGrid.textContent = fmt(data.grid, 3);
    }
  }

  /* ======================================================================
     UI SYNC
     ====================================================================== */
  function setFill(input) {
    if (!input) return;
    const min = parseFloat(input.min), max = parseFloat(input.max);
    const v = parseFloat(input.value);
    input.style.setProperty('--fill', ((v - min) / (max - min) * 100).toFixed(1) + '%');
  }

  function syncToolButtons() {
    $$('.tool-seg button').forEach((b) => b.classList.toggle('active', b.dataset.tool === state.tool));
  }

  function syncMaskList() {
    if (!el.maskList) return;
    el.maskList.innerHTML = '';
    if (!state.masks.length) {
      el.maskEmpty = document.createElement('div');
      el.maskEmpty.className = 'mask-empty';
      el.maskEmpty.id = 'maskEmpty';
      el.maskEmpty.textContent = '暂无自定义屏蔽区，安装孔避让已生效。';
      el.maskList.appendChild(el.maskEmpty);
    } else {
      for (const mk of state.masks) {
        const row = document.createElement('div');
        row.className = 'mask-row' + (state.selected && state.selected.kind === 'mask' && state.selected.id === mk.id ? ' active' : '');
        row.dataset.maskId = String(mk.id);
        row.innerHTML = `<span class="m-id">屏蔽 ${String(mk.id).padStart(2, '0')}</span><span class="m-shape">${mk.type === 'rect' ? '矩形' : '椭圆'}</span><span class="m-size">${fmt(Math.abs(mk.w), 1)} × ${fmt(Math.abs(mk.h), 1)}</span><button class="m-del" type="button" title="删除此屏蔽区" data-del="${mk.id}">×</button>`;
        row.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-del]')) return;
          state.selected = { kind: 'mask', id: mk.id };
          syncUI(); syncMaskList(); drawEditor();
        });
        row.querySelector('[data-del]').addEventListener('click', (ev) => {
          ev.stopPropagation();
          removeMask(mk.id);
        });
        el.maskList.appendChild(row);
      }
    }
    const selectedMask = state.selected && state.selected.kind === 'mask';
    el.deleteMaskBtn.disabled = !selectedMask;
    el.deleteMaskBtn.textContent = '删除屏蔽';
    if (el.railMaskCount) el.railMaskCount.textContent = `${state.masks.length} 区`;
    if (el.stageMasks) el.stageMasks.textContent = state.masks.length;
  }

  function syncUI() {
    const L = state.length;
    el.headLength.textContent = fmt(L, 1);
    el.headMode.textContent = `总高 ${fmt(totalHeightMm(), 2)} mm`;
    el.lengthMeta.textContent = fmt(L, 1) + ' mm';
    el.baseDim.textContent = `${fmt(L, 0)} × 16 × 6 mm`;
    el.directionVal.textContent = `总高 ${fmt(totalHeightMm(), 2)}`;
    el.riseVal.textContent = fmt2(state.rise);
    el.depthVal.textContent = fmt2(state.depth);
    el.totalHeight.textContent = fmt(totalHeightMm(), 2);
    el.reliefRangeVal.textContent = fmt2(state.rise + state.depth);
    el.stageTotalHeight.textContent = fmt(totalHeightMm(), 2);
    el.roH.textContent = fmt(totalHeightMm(), 2);
    const fullFrame = frameIsFull();
    el.frameModeMeta.textContent = fullFrame ? '全顶面' : '中央框';
    el.frameNote.textContent = fullFrame ? '全顶面 · 孔位让位' : '中央框 · 同心圆弧';
    el.marginVal.textContent = fullFrame ? '—' : fmt(state.margin, 1);
    el.marginRange.disabled = fullFrame;
    el.marginField.classList.toggle('is-disabled', fullFrame);
    el.gridVal.textContent = fmt(state.grid, 3) + ' mm';
    el.railQuality.textContent = fmt(state.grid, 3) + ' mm';
    el.widthVal.textContent = fmt(state.placement.w, 1);
    el.roL.textContent = fmt(L, 1);
    el.previewChip.innerHTML = `↑ <b>${fmt2(state.invertRelief ? state.depth : state.rise)}</b> / ↓ <b>${fmt2(state.invertRelief ? state.rise : state.depth)}</b> mm${state.invertRelief ? ' · INV' : ''}`;
    const frame = getFrameBounds();
    el.bayVal.textContent = `${fmt(frame.w, 1)} × ${fmt(frame.h, 1)} mm`;
    el.holeBNote.textContent = `X ${fmt(L - HOLE_X, 1)} / Y ${fmt(HOLE_Y, 1)}`;
    el.holeBVal.textContent = 'Ø 10.2';
    const r = getPlacementRect();
    el.footRelief.innerHTML = `${fmt(r.w, 1)} × ${fmt(r.h, 1)} <em>mm</em>`;
    el.stageRelief.textContent = `${fmt(r.w, 1)} × ${fmt(r.h, 1)}`;
    el.stageGrid.textContent = fmt(state.grid, 3);
    if (!meshData && el.precisionEff) { el.precisionEff.textContent = `图案区域 ${fmt(state.grid, 3)} mm`; el.precisionEff.classList.remove('capped'); }
    el.stageMasks.textContent = state.masks.length;
    el.reliefStats.textContent = '图案可移出浮雕框，仅框内部分参与渲染。拖动图案调整位置，选中后拖动右下角缩放。';
    if (state.pattern) {
      el.imageStats.textContent = `有效图案 ${fmt(state.pattern.coverage, 1)}% · 采样宽 ${state.pattern.w}px。图像只在本地处理，不会上传。`;
    }

    // Range values
    const ranges = [
      [el.marginRange, state.margin], [el.riseRange, state.rise], [el.depthRange, state.depth],
      [el.precisionRange, state.grid], [el.widthRange, state.placement.w], [el.thresholdRange, Math.round(state.proc.threshold * 100)],
      [el.lineWidthRange, state.proc.lineWidth], [el.edgeRange, Math.round(state.proc.edge * 100)],
      [el.levelsRange, state.proc.levels], [el.contrastRange, state.proc.contrast],
      [el.gammaRange, state.proc.gamma]
    ];
    el.widthRange.max = String(maxImageWidth().toFixed(1));
    el.widthRange.min = '2';
    for (const [input, v] of ranges) {
      if (document.activeElement !== input && Math.abs(parseFloat(input.value) - v) > 0.001) input.value = v;
      setFill(input);
    }
    el.thresholdVal.textContent = Math.round(state.proc.threshold * 100);
    el.lineWidthVal.textContent = fmt2(state.proc.lineWidth);
    el.edgeVal.textContent = Math.round(state.proc.edge * 100);
    el.levelsVal.textContent = state.proc.levels;
    el.contrastVal.textContent = fmt2(state.proc.contrast);
    el.gammaVal.textContent = fmt2(state.proc.gamma);
    const methodName = state.proc.method === 'line' ? '素线画' : '灰度分层';
    el.methodVal.textContent = methodName;
    el.methodMeta.textContent = methodName;
    el.fileName.textContent = state.sourceInfo.name;
    el.fileMeta.textContent = state.sourceInfo.meta;
    el.hudScale.textContent = ed.s.toFixed(1);

    // Active buttons
    $$('#lengthSeg button').forEach((b) => b.classList.toggle('active', b.dataset.length === state.lengthKey));
    $$('#frameModeSeg button').forEach((b) => b.classList.toggle('active', b.dataset.frame === state.frameMode));
    $$('#rotateSeg button').forEach((b) => b.classList.toggle('active', parseFloat(b.dataset.rot) === state.placement.rot));
    $$('#methodSeg button').forEach((b) => b.classList.toggle('active', b.dataset.method === state.proc.method));
    $$('.line-only').forEach((n) => { n.style.display = state.proc.method === 'line' ? '' : 'none'; });
    $$('.gray-only').forEach((n) => { n.style.display = state.proc.method === 'gray' ? '' : 'none'; });

    el.invertCheck.checked = state.proc.invert;
    el.cropCheck.checked = state.proc.crop;
    el.autoContrastCheck.checked = state.proc.autoContrast;
    el.removeBgCheck.checked = state.proc.removeBg;
    el.invertReliefCheck.checked = state.invertRelief;
    el.invertRow.classList.toggle('active', state.invertRelief);

    if (document.activeElement !== el.posX) el.posX.value = fmt(state.placement.x, 1);
    if (document.activeElement !== el.posY) el.posY.value = fmt(state.placement.y, 1);
    el.deleteMaskBtn.disabled = !(state.selected && state.selected.kind === 'mask');
    if (meshData) updateStats(meshData);
  }

  function setStatus(text, accent) {
    el.editorStatus.textContent = text;
    el.editorStatusDot.classList.toggle('accent', !!accent);
  }

  /* ======================================================================
     SOURCE LOADING / SAMPLE
     ====================================================================== */
  function updateSourceThumb(src) {
    if (!el.sourceThumb) return;
    try {
      if (src instanceof HTMLCanvasElement) {
        el.sourceThumb.src = src.toDataURL('image/png');
      } else if (src && (src.currentSrc || src.src)) {
        el.sourceThumb.src = src.currentSrc || src.src;
      }
    } catch (e) { /* thumbnail is non-critical */ }
  }

  /* ---------------------------------------------------------------------
     PRESET TEXTURES
     --------------------------------------------------------------------- */
  const PRESET_INFO = {
    contour: { name: 'TOPO / 等高线', label: '等高线', meta: '随机等高线' },
    carbon: { name: 'CARBON / 编织碳纹', label: '编织碳纹', meta: '随机编织碳纹' },
    flow: { name: 'FORGED / 锻造流纹', label: '锻造流纹', meta: '随机锻造流纹' }
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeValueNoise(seed) {
    const size = 64;
    const rng = mulberry32(seed);
    const table = new Float32Array(size * size);
    for (let i = 0; i < table.length; i++) table[i] = rng();
    const at = (ix, iy) => table[((iy % size) + size) % size * size + (((ix % size) + size) % size)];
    return function (x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const tx = x - xi, ty = y - yi;
      const u = tx * tx * (3 - 2 * tx);
      const v = ty * ty * (3 - 2 * ty);
      const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
      return lerp(lerp(a, b, u), lerp(c, d, u), v);
    };
  }

  function fbm2(noise, x, y, octaves) {
    let sum = 0, amp = 1, freq = 1, norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += noise(x * freq + i * 17.13, y * freq + i * 9.71) * amp;
      norm += amp;
      amp *= 0.52;
      freq *= 2.03;
    }
    return sum / Math.max(1e-6, norm);
  }

  function presetSpec() {
    const f = getFrameInnerBounds();
    const aspect = clamp(f.w / Math.max(1, f.h), 6, 15);
    const W = 2200;
    const H = clamp(Math.round(W / aspect), 150, 300);
    return { W, H, frameW: Math.max(10, f.w), frameH: Math.max(2, f.h) };
  }

  function valuesToCanvas(W, H, values) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const out = ctx.createImageData(W, H);
    const d = out.data;
    for (let i = 0; i < values.length; i++) {
      const v = Math.round(clamp(values[i], 0, 1) * 255);
      const j = i * 4;
      d[j] = v; d[j + 1] = v; d[j + 2] = v; d[j + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    return c;
  }

  function contourLineCanvas(W, H, values, levels) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const out = ctx.createImageData(W, H);
    const d = out.data;
    const q = new Uint8Array(W * H);
    for (let i = 0; i < q.length; i++) q[i] = Math.min(levels - 1, Math.floor(values[i] * levels));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const q0 = q[i];
        let line = false;
        // 3x3 boundary band survives downsampling and keeps contours continuous.
        for (let dy = -1; dy <= 1 && !line; dy++) {
          const yy = clamp(y + dy, 0, H - 1);
          for (let dx = -1; dx <= 1; dx++) {
            const xx = clamp(x + dx, 0, W - 1);
            if (q[yy * W + xx] !== q0) { line = true; break; }
          }
        }
        const v = line ? 0 : 255;
        const j = i * 4;
        d[j] = v; d[j + 1] = v; d[j + 2] = v; d[j + 3] = line ? 255 : 0;
      }
    }
    ctx.putImageData(out, 0, 0);
    return c;
  }

  function carbonLineCanvas(W, H, frameW, seed) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const out = ctx.createImageData(W, H);
    const d = out.data;
    const cell = Math.max(8, Math.round(0.66 * W / frameW));
    const phase = (seed & 3);
    for (let y = 0; y < H; y++) {
      const cy = Math.floor(y / cell);
      const ly = (y - cy * cell) / cell;
      for (let x = 0; x < W; x++) {
        const cx = Math.floor(x / cell);
        const lx = (x - cx * cell) / cell;
        const twill = ((cx + cy + phase) & 3) < 2;
        const u = twill ? lx : ly;
        const v = twill ? ly : lx;
        const edge = lx < 0.07 || lx > 0.93 || ly < 0.07 || ly > 0.93;
        const fiber = Math.abs(Math.sin(u * Math.PI * 2 * 3 + (twill ? 1.3 : 0) + phase)) < 0.11;
        const seam = v < 0.035 || v > 0.965;
        const line = edge || fiber || seam;
        const val = line ? 0 : 255;
        const j = (y * W + x) * 4;
        d[j] = val; d[j + 1] = val; d[j + 2] = val; d[j + 3] = line ? 255 : 0;
      }
    }
    ctx.putImageData(out, 0, 0);
    return c;
  }

  function buildContourPreset(seed) {
    const { W, H } = presetSpec();
    const base = makeValueNoise(seed);
    const warp = makeValueNoise(seed ^ 0x9e3779b9);
    const values = new Float32Array(W * H);
    const yScale = H / W;
    const freq = 12;
    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const wx = fbm2(warp, u * 3.0 + 3.1, v * yScale * 3.0 + 7.4, 3) - 0.5;
        const wy = fbm2(warp, u * 2.6 + 9.2, v * yScale * 2.6 + 1.6, 3) - 0.5;
        let n = fbm2(
          base,
          (u + wx * 0.14) * freq + 1.5,
          (v + wy * 0.14) * yScale * freq + 8.2,
          4
        );
        n = clamp((n - 0.16) / 0.68, 0, 1);
        values[y * W + x] = 0.08 + 0.84 * n;
      }
    }
    return {
      gray: valuesToCanvas(W, H, values),
      line: contourLineCanvas(W, H, values, 10),
      W, H, seed
    };
  }

  function buildCarbonPreset(seed) {
    const { W, H, frameW } = presetSpec();
    const values = new Float32Array(W * H);
    const cell = Math.max(8, Math.round(0.66 * W / frameW));
    const phase = (seed & 3);
    for (let y = 0; y < H; y++) {
      const cy = Math.floor(y / cell);
      const ly = (y - cy * cell) / cell;
      for (let x = 0; x < W; x++) {
        const cx = Math.floor(x / cell);
        const lx = (x - cx * cell) / cell;
        const twill = ((cx + cy + phase) & 3) < 2;
        const u = twill ? lx : ly;
        const v = twill ? ly : lx;
        const edge = smoothstep(0.02, 0.14, u) * smoothstep(0.02, 0.14, 1 - u);
        const seam = smoothstep(0.02, 0.10, v) * smoothstep(0.02, 0.10, 1 - v);
        const round = Math.pow(Math.max(0, Math.sin(v * Math.PI)), 0.72);
        const fiber = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 7 + (twill ? 1.3 : 0) + phase);
        let val = 0.12 + 0.78 * round * edge * seam * (0.82 + 0.18 * fiber);
        val += 0.04 * Math.sin((x + y) * 0.06 + seed * 0.01);
        values[y * W + x] = clamp(val, 0, 1);
      }
    }
    const gray = valuesToCanvas(W, H, values);
    return { gray, line: carbonLineCanvas(W, H, frameW, seed), W, H, seed };
  }

  function buildFlowPreset(seed) {
    const { W, H } = presetSpec();
    const base = makeValueNoise(seed);
    const values = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const warp = fbm2(base, u * 2.4 + 3.2, v * 4.5 + 8.1, 4) - 0.5;
        const warp2 = fbm2(base, u * 5.2 + 6.4, v * 2.2 + 1.2, 2) - 0.5;
        const t = v + warp * 0.26 + warp2 * 0.09;
        const band = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 6.2);
        const fine = 0.5 + 0.5 * Math.sin((v * 52 + warp * 6) * Math.PI * 2);
        let val = 0.13 + 0.74 * Math.pow(band, 0.86) + 0.07 * fine;
        val += 0.025 * Math.sin((u * 9 + v * 2.5) * Math.PI * 2);
        values[y * W + x] = clamp(val, 0, 1);
      }
    }
    const gray = valuesToCanvas(W, H, values);
    return { gray, line: contourLineCanvas(W, H, values, 7), W, H, seed };
  }

  function buildPreset(key, seed) {
    const info = PRESET_INFO[key] || PRESET_INFO.contour;
    const data = key === 'carbon' ? buildCarbonPreset(seed)
      : key === 'flow' ? buildFlowPreset(seed)
      : buildContourPreset(seed);
    return Object.assign({ key, info }, data);
  }

  function presetSourceForMode() {
    const data = state.presetData;
    if (!data) return null;
    return state.proc.method === 'line' ? data.line : data.gray;
  }

  function updatePresetUI() {
    if (!el.presetGrid) return;
    el.presetGrid.querySelectorAll('[data-preset]').forEach((b) => {
      const active = b.dataset.preset === state.preset;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function applyPreset(key) {
    const seed = (Math.random() * 0x7fffffff) | 0;
    const data = buildPreset(key, seed);
    const info = data.info;
    state.proc.invert = false;
    state.proc.crop = true;
    state.proc.autoContrast = true;
    state.proc.removeBg = true;
    state.proc.contrast = 1;
    state.proc.gamma = 1;
    state.proc.threshold = 0.50;
    state.proc.lineWidth = key === 'contour' ? 0.20 : key === 'carbon' ? 0.14 : 0.20;
    state.proc.edge = 0;
    state.proc.levels = key === 'contour' ? 6 : 5;
    const methodName = state.proc.method === 'line' ? '素线画' : '灰度分层';
    const src = state.proc.method === 'line' ? data.line : data.gray;
    const meta = `${info.meta} · ${methodName} · 再次点击换一张`;
    const layer = makeLayer(src, info.name, meta, false, key, data);
    commitNewLayer(layer);
    setStatus(`${info.label} · 已生成随机纹理`, true);
    toast('TEXTURE', `${info.label} · 已生成，再次点击可换一张`);
  }

  function syncPresetSource() {
    const methodName = state.proc.method === 'line' ? '素线画' : '灰度分层';
    let any = false;
    for (const layer of state.layers) {
      if (!layer.presetData) continue;
      layer.source = state.proc.method === 'line' ? layer.presetData.line : layer.presetData.gray;
      layer.sourceInfo.meta = `${layer.presetData.info.meta} · ${methodName} · 再次点击换一张`;
      any = true;
    }
    const active = activeLayer();
    if (active) setActiveLayer(active);
    if (active) updateSourceThumb(active.source);
    return any;
  }

  function commitNewLayer(layer) {
    state.layers.unshift(layer);
    setActiveLayer(layer);
    state.selected = { kind: 'image' };
    state.tool = 'select';
    syncToolButtons();
    updateSourceThumb(layer.source);
    processImage();
    fitPlacement(true);
    clampPlacement();
    // Re-run so line widths are based on the fitted millimetre width.
    processImage();
    clampPlacement();
    syncUI();
    syncMaskList();
    updatePresetUI();
    renderLayerDock();
    scheduleBuild(0);
    drawEditor();
    setStatus('拖动图案 · 仅框内渲染', false);
  }

  function makeLayer(src, name, meta, isSample, preset, presetData) {
    return {
      id: ++layerSeq,
      source: src,
      sourceInfo: { name, meta, isSample: !!isSample },
      placement: { x: state.length / 2, y: 8, w: 52, rot: 0 },
      pattern: null,
      preset: preset || null,
      presetData: presetData || null
    };
  }

  function loadSource(src, name, meta, isSample) {
    if (!src) return;
    commitNewLayer(makeLayer(src, name, meta, isSample, null, null));
  }

  async function fileToSource(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      toast('IMAGE', '请选择 PNG / JPG / WEBP / SVG 图片');
      return null;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    img.__objectUrl = url;
    return img;
  }

  async function handleFile(file) {
    try {
      const img = await fileToSource(file);
      if (!img) return;
      const d = imageDimensions(img);
      loadSource(img, file.name.replace(/\.[^.]+$/, ''), `${d.w} × ${d.h} px · 本地图像`, false);
      toast('IMAGE', `已添加图层 ${file.name}`);
    } catch (e) {
      console.error(e);
      toast('IMAGE', '无法读取这张图片');
    }
  }

  function buildSampleCanvas() {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 206;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';

    // Index block
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 136, 170);
    ctx.font = '800 92px Saira, sans-serif';
    ctx.fillText('01', 32, 126);
    ctx.font = '600 15px Saira, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('FIELD', 34, 158);

    // Vertical separator
    ctx.fillRect(174, 18, 3, 170);

    // Wordmark
    ctx.fillStyle = '#000';
    ctx.font = '800 94px Saira, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '7px';
    ctx.fillText('MONDAY STU', 208, 116);
    ctx.font = '600 22px Saira, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '7px';
    ctx.fillText('M-LOK RELIEF SYSTEM / FIELD EDITION', 212, 160);

    // Technical rule and ticks
    ctx.fillRect(208, 179, 1180, 3);
    for (let x = 208; x <= 1388; x += 42) {
      ctx.fillRect(x, 184, 2, x % 210 === 208 ? 12 : 7);
    }
    ctx.fillRect(1417, 18, 3, 170);
    ctx.font = '600 16px Saira, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.save();
    ctx.translate(1506, 173);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('REV. 01 / 2026', 0, 0);
    ctx.restore();
    return c;
  }

  async function makeSample() {
    try {
      await Promise.race([
        document.fonts.load('800 94px Saira'),
        new Promise((r) => setTimeout(r, 1800))
      ]);
      await document.fonts.ready;
    } catch (e) { /* fallback font is acceptable */ }
    sampleCanvas = buildSampleCanvas();
  }

  /* ======================================================================
     EXPORT
     ====================================================================== */
  function writeTriangle(dv, off, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    dv.setFloat32(off, nx, true); dv.setFloat32(off + 4, ny, true); dv.setFloat32(off + 8, nz, true);
    dv.setFloat32(off + 12, ax, true); dv.setFloat32(off + 16, ay, true); dv.setFloat32(off + 20, az, true);
    dv.setFloat32(off + 24, bx, true); dv.setFloat32(off + 28, by, true); dv.setFloat32(off + 32, bz, true);
    dv.setFloat32(off + 36, cx, true); dv.setFloat32(off + 40, cy, true); dv.setFloat32(off + 44, cz, true);
    dv.setUint16(off + 48, 0, true);
  }

  function exportSTL() {
    if (!meshData) {
      toast('EXPORT', '网格尚未生成，请稍候');
      return;
    }
    if (meshData.requestedGrid > state.grid + 0.0001) {
      rebuild(false);
    }
    const base = meshData.basePos;
    const rel = meshData.reliefPos;
    const idx = meshData.reliefIdx;
    const total = meshData.totalTris;
    const buf = new ArrayBuffer(84 + total * 50);
    const dv = new DataView(buf);
    const header = 'MONDAY STU M-LOK relief cover binary STL';
    for (let i = 0; i < Math.min(79, header.length); i++) dv.setUint8(i, header.charCodeAt(i));
    dv.setUint32(80, total, true);
    let off = 84;
    for (let i = 0; i < base.length; i += 9) {
      writeTriangle(dv, off, base[i], base[i + 1], base[i + 2], base[i + 3], base[i + 4], base[i + 5], base[i + 6], base[i + 7], base[i + 8]);
      off += 50;
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
      writeTriangle(dv, off, rel[a], rel[a + 1], rel[a + 2], rel[b], rel[b + 1], rel[b + 2], rel[c], rel[c + 1], rel[c + 2]);
      off += 50;
    }
    const blob = new Blob([buf], { type: 'model/stl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const tag = `H${fmt(state.rise, 2).replace('.', 'P')}_D${fmt(state.depth, 2).replace('.', 'P')}`;
    a.download = `MONDAYSTU_MLOK_${state.length}MM_${tag}${state.invertRelief ? '_INV' : ''}.stl`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 7000);
    el.exportBtn.animate?.([
      { transform: 'translateY(0)' },
      { transform: 'translateY(1px)' },
      { transform: 'translateY(0)' }
    ], { duration: 160, easing: 'cubic-bezier(.7,0,.2,1)' });
    toast('STL', `已导出 ${fmtInt(total)} 个三角面 / ${(buf.byteLength / 1024 / 1024).toFixed(2)} MB`);
  }

  /* ======================================================================
     TOAST
     ====================================================================== */
  function toast(tag, message) {
    el.toast.replaceChildren();
    const b = document.createElement('b');
    b.textContent = tag;
    const span = document.createElement('span');
    span.textContent = message;
    el.toast.append(b, span);
    el.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.toast.classList.remove('show'), 3300);
  }

  /* ======================================================================
     VIEW SPLITTER
     ====================================================================== */
  function isWideSplit() { return window.innerWidth > 1160; }

  function applySplit(stagePx) {
    if (!isWideSplit() || !el.workspace || !el.railPanel) return;
    const wsW = el.workspace.getBoundingClientRect().width;
    const railW = el.railPanel.getBoundingClientRect().width;
    const splitW = 11;
    const avail = Math.max(200, wsW - railW - splitW);
    const minStage = 300;
    const minPreview = 380;
    const maxStage = Math.max(minStage, avail - minPreview);
    const stage = clamp(stagePx, Math.min(minStage, maxStage), maxStage);
    el.workspace.style.setProperty('--stage-w', stage + 'px');
    state.splitRatio = stage / avail;
    if (el.viewSplitter) {
      el.viewSplitter.setAttribute('aria-valuemin', String(minStage));
      el.viewSplitter.setAttribute('aria-valuemax', String(Math.round(maxStage)));
      el.viewSplitter.setAttribute('aria-valuenow', String(Math.round(state.splitRatio * 100)));
    }
  }

  function layoutSplitter() {
    if (!isWideSplit() || !el.workspace || !el.railPanel) return;
    const wsW = el.workspace.getBoundingClientRect().width;
    const railW = el.railPanel.getBoundingClientRect().width;
    const avail = Math.max(200, wsW - railW - 11);
    applySplit(avail * state.splitRatio);
  }

  function bindSplitter() {
    if (!el.viewSplitter) return;
    let drag = null;
    el.viewSplitter.addEventListener('pointerdown', (ev) => {
      if (!isWideSplit()) return;
      ev.preventDefault();
      el.viewSplitter.setPointerCapture(ev.pointerId);
      el.viewSplitter.classList.add('is-dragging');
      drag = { id: ev.pointerId };
    });
    el.viewSplitter.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      const wsRect = el.workspace.getBoundingClientRect();
      const railW = el.railPanel.getBoundingClientRect().width;
      applySplit(ev.clientX - wsRect.left - railW - 5.5);
    });
    const end = (ev) => {
      if (!drag) return;
      drag = null;
      el.viewSplitter.classList.remove('is-dragging');
      if (el.viewSplitter.hasPointerCapture(ev.pointerId)) el.viewSplitter.releasePointerCapture(ev.pointerId);
      resizeEditor();
    };
    el.viewSplitter.addEventListener('pointerup', end);
    el.viewSplitter.addEventListener('pointercancel', end);
    el.viewSplitter.addEventListener('keydown', (ev) => {
      if (!isWideSplit()) return;
      const stage = el.stage.getBoundingClientRect().width;
      const step = ev.shiftKey ? 64 : 24;
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); applySplit(stage - step); resizeEditor(); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); applySplit(stage + step); resizeEditor(); }
      if (ev.key === 'Home') { ev.preventDefault(); applySplit(el.workspace.getBoundingClientRect().width * 0.45); resizeEditor(); }
    });
  }

  /* ======================================================================
     MASK ACTIONS
     ====================================================================== */
  function removeMask(id) {
    state.masks = state.masks.filter((m) => m.id !== id);
    if (state.selected && state.selected.kind === 'mask' && state.selected.id === id) {
      state.selected = { kind: 'image' };
    }
    syncUI(); syncMaskList(); scheduleBuild(0); drawEditor();
  }

  function clearMasks() {
    if (!state.masks.length) return;
    state.masks = [];
    state.selected = { kind: 'image' };
    syncUI(); syncMaskList(); scheduleBuild(0); drawEditor();
    toast('MASK', '已清空所有自定义屏蔽区');
  }

  function setTool(tool) {
    state.tool = tool;
    syncToolButtons();
    if (tool === 'rect' || tool === 'ellipse') {
      setStatus('在画布上拖拽框选屏蔽区', true);
      el.editorWrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      setStatus('拖动图案 · 仅框内渲染', false);
    }
  }

  /* ======================================================================
     EVENT BINDING
     ====================================================================== */
  function bindUI() {
    // length
    el.lengthSeg.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-length]');
      if (!b) return;
      const key = b.dataset.length;
      if (key === state.lengthKey) return;
      state.lengthKey = key;
      state.length = LENGTHS[key];
      state.masks = state.masks.filter((mk) => {
        mk.x = clamp(mk.x, 0, state.length - 0.8);
        mk.w = Math.min(mk.w, state.length - mk.x);
        return mk.w >= 0.8 && mk.h >= 0.8;
      });
      if (state.selected && state.selected.kind === 'mask' && !state.masks.some((m) => m.id === state.selected.id)) {
        state.selected = { kind: 'image' };
      }
      clampPlacement();
      computeView();
      syncUI();
      syncMaskList();
      scheduleBuild(0);
      drawEditor();
      frameView(true);
      setStatus('基体已切换 · 视图已重新适配', true);
      window.setTimeout(() => setStatus('拖动图案 · 仅框内渲染', false), 900);
    });

    // relief frame
    el.frameModeSeg.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-frame]');
      if (!b) return;
      state.frameMode = b.dataset.frame;
      syncUI(); drawEditor(); scheduleBuild(0);
      setStatus(state.frameMode === 'full' ? '全顶面 · 孔位自动让位' : '中央框 · 圆弧边界', true);
      window.setTimeout(() => setStatus('拖动图案 · 仅框内渲染', false), 1000);
    });

    // precision (continuous)
    el.precisionRange.addEventListener('input', () => {
      state.grid = parseFloat(el.precisionRange.value);
      syncUI();
      scheduleBuild(70, true);
    });
    el.precisionRange.addEventListener('change', () => {
      state.grid = parseFloat(el.precisionRange.value);
      syncUI();
      scheduleBuild(0, false);
    });

    // ranges
    el.marginRange.addEventListener('input', () => {
      state.margin = parseFloat(el.marginRange.value);
      clampPlacement(); syncUI(); drawEditor(); scheduleBuild(25, true);
    });
    el.riseRange.addEventListener('input', () => {
      state.rise = parseFloat(el.riseRange.value);
      syncUI(); scheduleBuild(25, true);
    });
    el.riseRange.addEventListener('change', () => scheduleBuild(0, false));
    el.depthRange.addEventListener('input', () => {
      state.depth = parseFloat(el.depthRange.value);
      syncUI(); scheduleBuild(25, true);
    });
    el.marginRange.addEventListener('change', () => scheduleBuild(0, false));
    el.depthRange.addEventListener('change', () => scheduleBuild(0, false));
    el.invertReliefCheck.addEventListener('change', () => {
      state.invertRelief = el.invertReliefCheck.checked;
      syncUI();
      scheduleBuild(0, false);
      setStatus(state.invertRelief ? '反转凸起 · 区域互换，尺寸不变' : '反转凸起已关闭', true);
      window.setTimeout(() => setStatus('拖动图案 · 仅框内渲染', false), 1000);
    });
    el.widthRange.addEventListener('input', () => {
      state.placement.w = parseFloat(el.widthRange.value);
      clampPlacement(); syncUI(); drawEditor(); scheduleBuild(35, true);
    });
    el.widthRange.addEventListener('change', () => { processImage(); scheduleBuild(0, false); });

    el.thresholdRange.addEventListener('input', () => {
      state.proc.threshold = parseFloat(el.thresholdRange.value) / 100;
      syncUI(); scheduleProcess();
    });
    el.lineWidthRange.addEventListener('input', () => {
      state.proc.lineWidth = parseFloat(el.lineWidthRange.value);
      syncUI(); scheduleProcess();
    });
    el.edgeRange.addEventListener('input', () => {
      state.proc.edge = parseFloat(el.edgeRange.value) / 100;
      syncUI(); scheduleProcess();
    });
    el.levelsRange.addEventListener('input', () => {
      state.proc.levels = parseInt(el.levelsRange.value, 10);
      syncUI(); scheduleProcess();
    });
    el.contrastRange.addEventListener('input', () => {
      state.proc.contrast = parseFloat(el.contrastRange.value);
      syncUI(); scheduleProcess();
    });
    el.gammaRange.addEventListener('input', () => {
      state.proc.gamma = parseFloat(el.gammaRange.value);
      syncUI(); scheduleProcess();
    });

    el.methodSeg.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-method]');
      if (!b) return;
      state.proc.method = b.dataset.method;
      syncPresetSource();
      syncUI(); scheduleProcess(); drawEditor();
    });

    epCheck(el.invertCheck, 'invert');
    epCheck(el.cropCheck, 'crop');
    epCheck(el.autoContrastCheck, 'autoContrast');
    epCheck(el.removeBgCheck, 'removeBg');

    el.rotateSeg.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-rot]');
      if (!b) return;
      state.placement.rot = parseInt(b.dataset.rot, 10);
      clampPlacement(); syncUI(); drawEditor(); scheduleProcess();
    });

    // numeric position
    const commitPos = () => {
      state.placement.x = clamp(parseFloat(el.posX.value) || state.placement.x, -state.length, state.length * 2);
      state.placement.y = clamp(parseFloat(el.posY.value) || state.placement.y, -16, 32);
      clampPlacement(); syncUI(); drawEditor(); scheduleBuild(25, true);
    };
    el.posX.addEventListener('change', commitPos);
    el.posY.addEventListener('change', commitPos);

    // tool actions
    $$('.tool-seg button').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
    el.addRectBtn.addEventListener('click', () => setTool('rect'));
    el.addEllipseBtn.addEventListener('click', () => setTool('ellipse'));
    el.deleteMaskBtn.addEventListener('click', () => {
      if (state.selected && state.selected.kind === 'mask') removeMask(state.selected.id);
    });
    el.clearMasksBtn.addEventListener('click', clearMasks);
    el.centerBtn.addEventListener('click', () => {
      const bay = getBay();
      state.placement.x = (bay.x0 + bay.x1) / 2;
      state.placement.y = (bay.y0 + bay.y1) / 2;
      clampPlacement(); syncUI(); drawEditor(); scheduleBuild(20);
    });
    el.fitBtn.addEventListener('click', () => {
      fitPlacement(true); syncUI(); drawEditor(); scheduleProcess();
    });

    // upload
    el.fileInput.addEventListener('change', () => {
      const f = el.fileInput.files && el.fileInput.files[0];
      if (f) handleFile(f);
      el.fileInput.value = '';
    });
    el.sampleBtn.addEventListener('click', () => {
      if (sampleCanvas) loadSource(sampleCanvas, 'MONDAY STU / SAMPLE', '示例图案 · 点击或拖入添加图层', true);
    });
    if (el.presetGrid) {
      el.presetGrid.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-preset]');
        if (!b) return;
        applyPreset(b.dataset.preset);
      });
    }
    if (el.layerTabs) {
      el.layerTabs.addEventListener('click', (ev) => {
        const del = ev.target.closest('[data-del-layer]');
        if (del) {
          ev.stopPropagation();
          deleteLayer(parseInt(del.dataset.delLayer, 10));
          return;
        }
        const tab = ev.target.closest('[data-layer-id]');
        if (!tab) return;
        const layer = state.layers.find((l) => l.id === parseInt(tab.dataset.layerId, 10));
        if (layer) activateLayer(layer);
      });
    }
    if (el.layerFront) el.layerFront.addEventListener('click', () => moveActiveLayer(-1));
    if (el.layerBack) el.layerBack.addEventListener('click', () => moveActiveLayer(1));

    // drag/drop image
    const wrap = el.editorWrap;
    let dragDepth = 0;
    wrap.addEventListener('dragenter', (ev) => {
      ev.preventDefault(); dragDepth++; wrap.classList.add('is-dragover');
    });
    wrap.addEventListener('dragover', (ev) => { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; });
    wrap.addEventListener('dragleave', (ev) => { dragDepth--; if (dragDepth <= 0) { dragDepth = 0; wrap.classList.remove('is-dragover'); } });
    wrap.addEventListener('drop', (ev) => {
      ev.preventDefault(); dragDepth = 0; wrap.classList.remove('is-dragover');
      const f = ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) handleFile(f);
    });

    // editor pointer
    el.editorCanvas.addEventListener('pointerdown', onEditorPointerDown);
    el.editorCanvas.addEventListener('pointermove', onEditorPointerMove);
    el.editorCanvas.addEventListener('pointerup', onEditorPointerUp);
    el.editorCanvas.addEventListener('pointercancel', onEditorPointerUp);
    el.editorCanvas.addEventListener('pointerleave', () => { if (!state.dragging) setCursor('crosshair'); });
    el.editorCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // keyboard
    window.addEventListener('keydown', (ev) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) {
        if (ev.key === 'Escape') document.activeElement.blur();
        return;
      }
      if (ev.key === 'Delete' || ev.key === 'Backspace') {
        if (state.selected && state.selected.kind === 'mask') {
          ev.preventDefault();
          removeMask(state.selected.id);
        }
      }
      if (ev.key === 'Escape') {
        cancelMaskDraw();
        state.tool = 'select';
        syncToolButtons();
        setStatus('拖动图案 · 仅框内渲染', false);
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'e') {
        ev.preventDefault(); exportSTL();
      }
    });

    el.exportBtn.addEventListener('click', exportSTL);
    bindSplitter();
    if (el.railJump) el.railJump.addEventListener('click', (ev) => {
      ev.preventDefault();
      el.railPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // resize editor
    new ResizeObserver(() => {
      resizeEditor();
    }).observe(el.editorWrap);
    window.addEventListener('resize', () => {
      layoutSplitter();
      resizeEditor();
      resizeThree();
      frameView(false);
      drawEditor();
    });
  }

  function epCheck(input, key) {
    input.addEventListener('change', () => {
      state.proc[key] = input.checked;
      syncUI();
      if (key === 'crop' || key === 'autoContrast') processImage();
      else scheduleProcess();
      scheduleBuild(0);
    });
  }

  function scheduleProcess() {
    window.clearTimeout(processTimer);
    processTimer = window.setTimeout(() => {
      processImage();
      scheduleBuild(0);
      drawEditor();
    }, 110);
  }

  /* ======================================================================
     BOOT
     ====================================================================== */
  async function boot() {
    initThree();

    await makeSample();
    if (sampleCanvas) {
      loadSource(sampleCanvas, 'MONDAY STU / SAMPLE', '示例图案 · 点击或拖入添加图层', true);
    }

    resizeEditor();
    bindUI();
    layoutSplitter();
    syncUI();
    syncMaskList();
    updatePresetUI();
    renderLayerDock();
    setStatus('拖动图案 · 仅框内渲染', false);
    drawEditor();
    resizeThree();
    frameView(true);
    scheduleBuild(0);

    // Ensure the initial call is not lost if the preview panel starts at 0 width.
    window.setTimeout(() => {
      layoutSplitter();
      resizeEditor();
      resizeThree();
      frameView(true);
      drawEditor();
      scheduleBuild(0);
    }, 120);
  }

  // Small read-only QA hook. It exposes no network capability and is not used by the UI.
  window.__MLOK__ = {
    version: '1.0',
    state,
    get mesh() { return meshData; },
    getBay,
    getPlacementRect,
    rebuild,
    scheduleBuild
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
