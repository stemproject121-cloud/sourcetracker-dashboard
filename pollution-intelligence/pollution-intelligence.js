/* SourceTracker Pollution Intelligence draft. Not activated by index.html. */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://pwzoemhjkxpwqxnsmzbi.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_6Fg7-8E_ePLycF7VxZsZ3Q__VdKw8yL';
  const $ = id => document.getElementById(id);
  const state = { mode: 'demo', rows: [], map: null, heat: null, client: null };
  function mount() {
    const view = $('view-air'); if (!view || $('stIntelligence')) return;
    const section = document.createElement('section'); section.id = 'stIntelligence'; section.className = 'panel st-intel';
    section.innerHTML = '<h2>Pollution Intelligence</h2><p>Relative sensor anomaly heatmap and rule-based pattern investigation.</p><div class="sti-controls"><label>Mode <select id="stiMode"><option value="demo">Demo · simulated</option><option value="live">Live · stored telemetry</option></select></label><label>Sensor <select id="stiSensor"><option value="mq2_raw">MQ-2</option><option value="mq3_raw">MQ-3</option><option value="mq5_raw">MQ-5</option><option value="mq135_raw">MQ-135</option><option value="temperature_c">Temperature</option><option value="humidity_percent">Humidity</option></select></label><button id="stiRefresh" class="sti-btn">Refresh</button></div><div id="stiMap" class="sti-map"></div><p id="stiStatus">Loading…</p><p class="sti-warning">MQ sensors provide raw prototype responses, not calibrated pollutant concentrations. A heatmap anomaly or nearby road/industry is not proof of a pollution source.</p>';
    view.appendChild(section);
    $('stiMode').onchange = () => { state.mode = $('stiMode').value; load(); };
    $('stiSensor').onchange = draw; $('stiRefresh').onclick = load;
  }
  function initMap() { if (!window.L || !$('stiMap')) return; state.map = L.map('stiMap').setView([22.8046,86.2029],11); L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:19,attribution:'© CARTO © OpenStreetMap'}).addTo(state.map); if (L.heatLayer) state.heat = L.heatLayer([],{radius:26,blur:20,max:1}).addTo(state.map); }
  async function load() {
    if (!state.client) return;
    $('stiStatus').textContent = 'Loading ' + state.mode + ' records…';
    try {
      const table = state.mode === 'demo' ? 'demo_telemetry_readings' : 'telemetry';
      let q = state.client.from(table).select('*').order('recorded_at',{ascending:false}).limit(1000);
      if (state.mode === 'demo') q = q.eq('simulated',true); else q = q.eq('is_demo',false).not('latitude','is',null).not('longitude','is',null);
      const result = await q; if (result.error) throw result.error;
      state.rows = (result.data || []).filter(r => Number.isFinite(Number(r.latitude)) && Number.isFinite(Number(r.longitude)));
      $('stiStatus').textContent = state.rows.length + ' geotagged ' + state.mode + ' records. Demo and live queries are separate.'; draw();
    } catch (e) { $('stiStatus').textContent = 'Load error: ' + e.message; }
  }
  function draw() {
    if (!state.map || !state.heat) return;
    const sensor = $('stiSensor').value;
    const vals = state.rows.map(r => Number(r[sensor] ?? (r.readings || {})[sensor.replace('_raw','')] )).filter(Number.isFinite);
    if (vals.length < 3) { state.heat.setLatLngs([]); return; }
    const sorted = vals.slice().sort((a,b)=>a-b), mid = Math.floor(sorted.length/2), med = sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
    const deviations = vals.map(v=>Math.abs(v-med)).sort((a,b)=>a-b), mad = deviations[Math.floor(deviations.length/2)] || 1;
    const points = state.rows.map(r => { const v = Number(r[sensor] ?? (r.readings || {})[sensor.replace('_raw','')]); if (!Number.isFinite(v)) return null; const score = Math.min(1,Math.max(0,(v-med)/(3.5*1.4826*mad))); return [Number(r.latitude),Number(r.longitude),Math.max(.08,score)]; }).filter(Boolean);
    state.heat.setLatLngs(points);
  }
  async function init() { mount(); if (!window.supabase || !window.supabase.createClient) { if ($('stiStatus')) $('stiStatus').textContent='Supabase client library not loaded.'; return; } state.client = window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY); initMap(); await load(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init); else init();
})();