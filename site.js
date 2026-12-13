if(!crypto.randomUUID){crypto.randomUUID=(()=>{const b=new Uint8Array(16);return()=>{crypto.getRandomValues(b);b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);};})();}
// Boot the agentify browser runtime for Clip Desk. See example: marrow_point_pizza_agentified/site.js
(async () => {
  const status = document.getElementById('assistant-status');
  const siteBase = new URL('./', import.meta.url).href;
  try {
    const { boot } = await import('./runtime/index.js');
    const booted = await boot('#agent-app', {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL('runtime/sandbox-worker.js', siteBase).href,
    });
    status.textContent = 'Assistant connected to this page.';
  } catch (e) {
    status.textContent = 'Assistant failed to start: ' + e.message;
  }
})();
