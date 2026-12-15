import * as jobs from './stars';
const buffers = (o) => Object.values(o).map((v) => v.buffer);
onmessage = ({ data: { id, job, args } }) => { try { const out = jobs[job](args); postMessage({ id, out }, buffers(out)); } catch (e) { postMessage({ id, err: String(e) }); } };
