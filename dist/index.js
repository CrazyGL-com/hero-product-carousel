import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as React from 'react';
import CrazyGLWrapper, { loadGoogleFont, useHeroReady } from '@crazygl/core';
import metadata from './metadata.json';
import './style.css';
/* Product Carousel

   A centred showcase carousel for transparent product PNGs: the active product
   sits large and front, while the previous and next ones peek in from the sides
   (scaled down and dimmed) to signal there is more to see. Swipe, drag, arrows or
   dots advance it; each product swings into the frame while its caption animates
   in with a chosen text transition. Floats on a customizable backdrop.

   Looping is handled by a per-slide "pose" (a continuous relative position): on
   each move every slide shifts by -delta so the leaving product glides off the
   edge it's heading toward (fade + un-zoom) instead of flying across the stage.
   Once a slide is off-screen it is silently recycled to the opposite edge, ready
   to slide back in — so there is never a visible jump across the carousel.
*/
function num(v, d) { const n = Number(v); return Number.isFinite(n) ? n : d; }
function clampN(v, a, b) { return Math.max(a, Math.min(b, Number.isFinite(v) ? v : a)); }
function ProductCarouselHero(props) {
    const { rootRef, reducedMotion, slideCount = 4, spacing = 100, sideScale = 0.66, sideOpacity = 0.45, sideBlur = 2, tiltSides = true, pointerParallax = 0.5, duration = 0.8, easing = 'expo', interval = 4.5, autoplay = true, textTransition = 'up', textColor = '#000000', accentColor = '#ff5a1f', bgTop = '#f3f1ee', bgBottom = '#e3ded7', floor = true, showArrows = true, showDots = true, showCounter = true, headingFont = 'Inter', bodyFont = 'Inter', } = props;
    useHeroReady(props);
    React.useEffect(() => { for (const f of [headingFont, bodyFont]) {
        if (!f || f === 'Inherit')
            continue;
        try {
            loadGoogleFont(f, { weights: ['300', '400', '500', '600', '700', '800'] });
        }
        catch { /* */ }
    } }, [headingFont, bodyFont]);
    const n = clampN(Math.round(num(slideCount, 4)), 1, 6);
    const slides = [];
    for (let i = 1; i <= n; i++)
        slides.push({ image: String(props[`slide${i}Image`] || ''), eyebrow: String(props[`slide${i}Eyebrow`] ?? ''), heading: String(props[`slide${i}Heading`] ?? ''), subtext: String(props[`slide${i}Subtext`] ?? '') });
    const dur = clampN(num(duration, 0.8), 0.2, 2);
    const ease = easing === 'expo' ? 'cubic-bezier(0.16,1,0.3,1)' : easing === 'back' ? 'cubic-bezier(0.34,1.4,0.5,1)' : easing === 'smooth' ? 'cubic-bezier(0.65,0,0.35,1)' : 'ease';
    // shortest signed relative position of slide i when slide `act` is centred
    const shortest = React.useCallback((i, act) => { let r = ((i - act) % n + n) % n; if (r > n / 2)
        r -= n; return r; }, [n]);
    const [active, setActive] = React.useState(0);
    const activeRef = React.useRef(0);
    const [pose, setPose] = React.useState(() => Array.from({ length: n }, (_, i) => ({ rel: i === 0 ? 0 : (i <= n / 2 ? i : i - n), animate: false })));
    const recycleT = React.useRef(null);
    const hovering = React.useRef(false);
    const timer = React.useRef(null);
    // reset when the slide count changes
    React.useEffect(() => {
        activeRef.current = 0;
        setActive(0);
        setPose(Array.from({ length: n }, (_, i) => ({ rel: shortest(i, 0), animate: false })));
    }, [n, shortest]);
    const navigate = React.useCallback((delta) => {
        if (!delta)
            return;
        const act = activeRef.current;
        const nx = (act + delta + n) % n;
        activeRef.current = nx;
        setActive(nx);
        setPose((prev) => {
            // flush any pending recycle (park off-screen slides on the correct side), then shift
            const base = prev.map((p, i) => Math.abs(p.rel) > 1.5 ? { rel: shortest(i, act), animate: false } : p);
            return base.map((p) => ({ rel: p.rel - delta, animate: !reducedMotion }));
        });
        window.clearTimeout(recycleT.current);
        recycleT.current = window.setTimeout(() => {
            setPose((prev) => prev.map((p, i) => Math.abs(p.rel) > 1.5 ? { rel: shortest(i, nx), animate: false } : p));
        }, dur * 1000 + 60);
    }, [n, shortest, reducedMotion, dur]);
    const goTo = React.useCallback((i) => { let d = ((i - activeRef.current) % n + n) % n; if (d > n / 2)
        d -= n; navigate(d); }, [n, navigate]);
    React.useEffect(() => {
        if (!autoplay || reducedMotion || n < 2)
            return;
        timer.current = window.setInterval(() => { if (!hovering.current)
            navigate(1); }, Math.max(1800, num(interval, 4.5) * 1000));
        return () => window.clearInterval(timer.current);
    }, [autoplay, reducedMotion, n, interval, navigate]);
    React.useEffect(() => () => window.clearTimeout(recycleT.current), []);
    const drag = React.useRef({ x: 0, on: false });
    // pointer parallax — the centred product drifts more than the dimmed sides
    const par = React.useRef({ x: 0, y: 0, tx: 0, ty: 0 });
    React.useEffect(() => {
        const root = rootRef.current;
        if (!root)
            return;
        const amt = clampN(num(pointerParallax, 0.5), 0, 2);
        if (reducedMotion || amt === 0) {
            root.style.setProperty('--px', '0px');
            root.style.setProperty('--py', '0px');
            return;
        }
        const move = (e) => { const r = root.getBoundingClientRect(); par.current.tx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5; par.current.ty = (e.clientY - r.top) / Math.max(1, r.height) - 0.5; };
        const leave = () => { par.current.tx = 0; par.current.ty = 0; };
        root.addEventListener('pointermove', move);
        root.addEventListener('pointerleave', leave);
        let raf = 0;
        const loop = () => { par.current.x += (par.current.tx - par.current.x) * 0.08; par.current.y += (par.current.ty - par.current.y) * 0.08; root.style.setProperty('--px', `${(par.current.x * amt * 34).toFixed(2)}px`); root.style.setProperty('--py', `${(par.current.y * amt * 22).toFixed(2)}px`); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
        return () => { cancelAnimationFrame(raf); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
    }, [rootRef, pointerParallax, reducedMotion]);
    const sp = clampN(num(spacing, 100), 20, 200), ss = clampN(num(sideScale, 0.66), 0.3, 1), so = clampN(num(sideOpacity, 0.45), 0, 1), sb = clampN(num(sideBlur, 2), 0, 12);
    const hf = headingFont && headingFont !== 'Inherit' ? `"${headingFont}", system-ui, sans-serif` : 'system-ui, sans-serif';
    const bf = bodyFont && bodyFont !== 'Inherit' ? `"${bodyFont}", system-ui, sans-serif` : 'system-ui, sans-serif';
    return (_jsx("crazygl-stage", { style: { background: `linear-gradient(${bgTop}, ${bgBottom})` }, children: _jsxs("div", { className: "pc-root", "data-txt": textTransition, style: { ['--pc-dur']: `${dur}s`, ['--pc-ease']: ease, ['--pc-accent']: accentColor, fontFamily: bf, color: textColor }, onPointerEnter: () => { hovering.current = true; }, onPointerLeave: () => { hovering.current = false; drag.current.on = false; }, onPointerDown: (e) => { drag.current = { x: e.clientX, on: true }; }, onPointerUp: (e) => { if (drag.current.on) {
                const dx = e.clientX - drag.current.x;
                drag.current.on = false;
                if (Math.abs(dx) > 45)
                    navigate(dx < 0 ? 1 : -1);
            } }, children: [_jsx("div", { className: "pc-stage", style: { perspective: '1400px' }, children: slides.map((s, i) => {
                        const p = pose[i] || { rel: shortest(i, active), animate: false };
                        const r = p.rel;
                        const ar = Math.abs(r);
                        const isCenter = ar < 0.5;
                        const visible = ar <= 1.5;
                        const tilt = tiltSides && !isCenter ? `rotateY(${-r * 18}deg)` : '';
                        const style = {
                            transform: `translate(-50%, -50%) translateX(${r * sp}%) scale(${isCenter ? 1 : ss}) ${tilt}`,
                            opacity: visible ? (isCenter ? 1 : so) : 0,
                            filter: isCenter ? 'none' : `blur(${sb}px)`,
                            zIndex: 20 - Math.round(ar * 4),
                            transition: p.animate ? `transform ${dur}s ${ease}, opacity ${dur}s ${ease}, filter ${dur}s ${ease}` : 'none',
                            pointerEvents: isCenter ? 'auto' : 'none',
                        };
                        return (_jsxs("div", { className: "pc-slide", style: style, "aria-hidden": !isCenter, onClick: () => { if (!isCenter)
                                navigate(r > 0 ? 1 : -1); }, children: [_jsx("div", { className: "pc-par", style: { ['--pf']: isCenter ? 1 : 0.4 }, children: s.image ? _jsx("img", { src: s.image, alt: "", draggable: false, className: "pc-img" }) : _jsx("div", { className: "pc-img pc-empty" }) }), floor ? _jsx("div", { className: "pc-shadow" }) : null] }, i));
                    }) }), _jsxs("div", { className: "pc-copy", children: [slides[active]?.eyebrow ? _jsx("div", { className: "pc-eyebrow", style: { color: accentColor }, children: slides[active].eyebrow }) : null, slides[active]?.heading ? _jsx("h2", { className: "pc-heading", style: { fontFamily: hf, color: textColor }, children: slides[active].heading }) : null, slides[active]?.subtext ? _jsx("p", { className: "pc-sub", children: slides[active].subtext }) : null] }, active), showCounter && n > 1 ? _jsxs("div", { className: "pc-counter", children: [String(active + 1).padStart(2, '0'), _jsxs("span", { children: [" / ", String(n).padStart(2, '0')] })] }) : null, showArrows && n > 1 ? (_jsxs(_Fragment, { children: [_jsx("button", { className: "pc-arrow pc-prev", "aria-label": "Previous", onClick: () => navigate(-1), children: "\u2039" }), _jsx("button", { className: "pc-arrow pc-next", "aria-label": "Next", onClick: () => navigate(1), children: "\u203A" })] })) : null, showDots && n > 1 ? _jsx("div", { className: "pc-dots", children: slides.map((_, i) => _jsx("button", { className: `pc-dot${i === active ? ' is-on' : ''}`, "aria-label": `Slide ${i + 1}`, onClick: () => goTo(i) }, i)) }) : null] }) }));
}
export default function ProductCarousel(props) {
    return _jsx(CrazyGLWrapper, { hero: ProductCarouselHero, metadata: metadata, ...props });
}
export { metadata };
