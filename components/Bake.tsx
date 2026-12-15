'use client';
// Development only: lets tools/bake-prints.mjs draw every print and stitch map in a real browser.
import { useEffect } from 'react';
export function Bake() { useEffect(() => { (async () => { const [w, g] = await Promise.all([import('@/stage/wardrobe'), import('@/stage/garment')]); Object.assign(window, { __bake: { w, g } }); })(); }, []); return <p>bake</p>; }
