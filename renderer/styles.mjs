export default `
.hs-icon,.hs-brand{display:inline-flex;align-items:center;justify-content:center;flex:none}
.hs-window button{appearance:none;cursor:pointer;background:none;border:0;padding:0;color:inherit;font:inherit;box-shadow:none;text-transform:none;letter-spacing:normal}
.hs-window .hs-icon,.hs-brand{width:29px;height:29px;border-radius:8px;font-size:19px}
.hs-overlay{--paper:#fff;--bg:#f6f7fa;--text:#182033;--dim:#606a7c;--rule:#e2e6ed;--active:#e9edff;--accent:#374ec7;--primary:#384ed5;color-scheme:light;background:var(--bg);color:var(--text);font:14px/1.5 system-ui,'Microsoft YaHei',sans-serif}
.hs-overlay.hs-dark{--paper:#202229;--bg:#191b21;--text:#f3f4f9;--dim:#adb5c7;--rule:#343844;--active:#30395f;--accent:#afbeff;--primary:#495fe3;color-scheme:dark}
.hs-window,.hs-window *{box-sizing:border-box}
.hs-window{width:min(100%,1600px);height:100dvh;margin:auto;display:flex;flex-direction:column;overflow:hidden;background:var(--paper)}
.hs-window :focus-visible{outline:2px solid var(--accent,#6378ff);outline-offset:2px}
.hs-head,.hs-footer,.hs-search{display:flex;align-items:center;gap:12px;flex:none}
.hs-head{padding:15px 20px;border-bottom:1px solid var(--rule)}
.hs-head strong{font-size:17px;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hs-brand{background:var(--primary);color:white}
.hs-wordmark{color:var(--dim);font:600 10px/1 ui-monospace,monospace;letter-spacing:.14em}
.hs-library{flex:1;min-height:0;display:grid;grid-template-columns:176px minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
.hs-window [hidden]{display:none!important}
.hs-library nav,.hs-grid,.hs-detail{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.hs-library nav{padding:14px 12px;background:var(--bg);border-right:1px solid var(--rule)}
.hs-library .hs-category{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;margin-bottom:3px;border-radius:7px;padding:6px 10px;font-size:13px;white-space:nowrap}
.hs-category:nth-child(2){margin-bottom:14px}
.hs-category small{margin-left:auto;font-size:11px;color:var(--dim);font-variant-numeric:tabular-nums}
.hs-library .hs-category:hover,.hs-icon:hover{background:var(--rule)}
.hs-library .hs-category[aria-pressed=true]{background:var(--active);color:var(--accent);font-weight:650}
.hs-results{min-width:0;min-height:0;display:flex;flex-direction:column}
.hs-search{margin:18px 22px 0;padding:0 13px;height:40px;color:var(--dim);background:var(--bg);border-radius:10px;border:1px solid var(--rule);font-size:12px;white-space:nowrap}
.hs-search:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--active)}
.hs-window .hs-search input{outline:none;background:transparent;color:var(--text);border:0;box-shadow:none;font:inherit;font-size:14px;min-width:0;padding:0;flex:1}
.hs-search input::placeholder{color:var(--dim)}
.hs-grid{padding:20px 22px 24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-content:start;gap:20px 16px;flex:1}
@media(min-width:1280px){.hs-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 20px}.hs-library{grid-template-columns:200px minmax(0,1fr)}}
.hs-grid .hs-card{display:flex;flex-direction:column;align-items:stretch;text-align:left;min-width:0;border-radius:10px;gap:3px}
.hs-art{position:relative;display:block;border-radius:10px;overflow:hidden;aspect-ratio:16/9;background:var(--bg);box-shadow:0 0 0 1px var(--rule);margin-bottom:6px;transition:box-shadow .15s ease}
.hs-art img{display:block;width:100%;height:100%;object-fit:cover}
.hs-card:hover .hs-art{box-shadow:0 0 0 2px var(--accent),0 6px 18px #0f183320}
.hs-card:hover strong,.hs-window .hs-reset{color:var(--accent)}
.hs-card strong,.hs-meta{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hs-card strong{font-size:14px;font-weight:620}
.hs-meta,.hs-footer,.hs-caption code{font-size:12px;color:var(--dim)}
.hs-badge{position:absolute;bottom:7px;right:7px;border-radius:4px;background:#11192bca;color:#fff;padding:3px 7px;font:11px/1.4 system-ui}
.hs-empty{grid-column:1/-1;text-align:center;padding:60px 0;display:grid;gap:10px}
.hs-detail{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;background:var(--bg);padding:20px}
.hs-preview-tools{display:flex;align-items:center;justify-content:flex-end;gap:4px;width:min(100%,800px);margin:0 auto 10px}
.hs-preview-tools .hs-icon{width:30px;height:30px;border-radius:7px}
.hs-preview-tools .hs-icon:disabled{opacity:.35;cursor:default}
.hs-zoom-label{margin-right:auto;color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}
.hs-page-controls{display:flex;align-items:center;gap:5px;color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}
.hs-page-controls .hs-icon{width:30px;height:30px;border-radius:7px}
.hs-page-controls .hs-icon:disabled{opacity:.35;cursor:default}
.hs-preview{flex:none;width:min(100%,800px);margin:0 auto;overflow:auto;overscroll-behavior:contain;background:var(--paper);border:1px solid var(--rule);border-radius:10px;scrollbar-width:thin}
.hs-preview-canvas{max-width:800px;min-width:0}
.hs-preview-canvas.hs-zoomed{max-width:none}
.hs-preview .hs-art{width:100%;max-width:none;min-width:0;margin:0;aspect-ratio:auto;border:0;border-radius:0;box-shadow:none;overflow:visible}
.hs-preview .hs-art img{display:block;width:100%;height:auto;max-width:none;object-fit:contain}
.hs-caption{width:min(100%,800px);margin:16px auto 0;overflow-wrap:anywhere}
.hs-caption p{color:var(--dim);margin:5px 0}
.hs-footer{justify-content:space-between;border-top:1px solid var(--rule);padding:12px 22px;min-height:46px}
.hs-footer [role=alert]{color:#dc534b}
.hs-footer .hs-primary{padding:10px 18px;background:var(--primary);color:white;border-radius:9px;font-size:14px;font-weight:600;display:flex;align-items:center;gap:8px;white-space:nowrap}
.hs-primary:hover{filter:brightness(1.12)}
@media(max-width:850px){.hs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hs-library{grid-template-columns:154px minmax(0,1fr)}}
@media(max-width:640px){.hs-wordmark{display:none}.hs-library{display:flex;flex-direction:column}.hs-library nav{display:flex;gap:5px;flex:none;padding:8px 12px;border:none}.hs-library .hs-category{margin:0;flex:none;width:auto}.hs-results{flex:1}.hs-grid{padding:15px;gap:16px 12px}.hs-search{margin:14px 14px 0}.hs-footer,.hs-head{padding:12px 14px}.hs-detail{padding:14px}.hs-footer .hs-primary{padding:9px 12px}}
@media(max-width:380px){.hs-grid{grid-template-columns:minmax(0,1fr)}}
`;
