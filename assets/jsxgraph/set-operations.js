/*
    Set operations on two sets (G12 Ch1 Sets, sec-operations-on-sets; Core and Essential).
    The rectangle is the universal set xi = {1, 2, ..., 12}; the numbers are fixed elements.
    Circles A and B move: drag a circle itself, or its centre point P or Q. Both stay inside xi.
    Six buttons choose the set to shade: A u B, A n B, A - B, B - A, A', B'.
    The shading is hatched (not colour alone), and two live readouts update on every drag:
    the set in words, and the set listed with its number of elements.
    Things to notice: A n B becomes empty when the circles move apart; when B lies inside A,
    A u B = A and A n B = B; A - B and B - A are different sets.

    Buttons: they are JSXGraph's own button elements, so they work inside the PreTeXt slate.
    The same choice is also exposed as the named function setSetOperation('union' | 'inter' |
    'diffAB' | 'diffBA' | 'compA' | 'compB') in case PreTeXt controls are preferred later.
*/

(function () {

    const board = JXG.JSXGraph.initBoard('jsxgraph-set-operations', {
        boundingbox: [-5, 4.1, 5, -3.4],          // 10 x 7.5 = 4:3, matches aspect="16:12"
        keepaspectratio: true,
        axis: false, grid: false,
        showCopyright: false, showNavigation: false,
        pan: { enabled: false }, zoom: { enabled: false }
    });

    // --- Parameters -------------------------------------------------------------
    const X0 = -4.6, X1 = 4.6, Y0 = -1.9, Y1 = 3.0;   // the rectangle xi
    const RA = 1.5, RB = 0.95;                       // B is smaller so it can fit inside A
    const BLUE = '#1565c0', RED = '#c62828', HATCH = '#1f5fa8';
    // The elements of xi, placed so that A only, A n B, B only and "neither" all have members at the start.
    const ELEMENTS = [
        { v: 1, x: -1.9, y: 1.0 }, { v: 2, x: -3.6, y: 2.3 }, { v: 3, x: 0.1, y: 0.55 },
        { v: 4, x: -1.7, y: -0.4 }, { v: 5, x: 3.2, y: 2.2 }, { v: 6, x: 0.15, y: 0.0 },
        { v: 7, x: 3.6, y: -1.2 }, { v: 8, x: 1.2, y: 0.9 }, { v: 9, x: -0.9, y: 1.4 },
        { v: 10, x: 1.1, y: -0.1 }, { v: 11, x: -3.8, y: -1.3 }, { v: 12, x: 2.6, y: -1.5 }
    ];
    const TEXT = { fixed: true, highlight: false, useMathJax: false, fontSize: 14 };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // --- Universal set ----------------------------------------------------------
    board.create('polygon', [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], {
        fixed: true, highlight: false, fillOpacity: 0, hasInnerPoints: false,
        vertices: { visible: false },
        borders: { strokeColor: '#000000', strokeWidth: 1.5, fixed: true, highlight: false }
    });
    board.create('text', [X0 + 0.15, Y1 - 0.3, 'ξ'],
        Object.assign({}, TEXT, { fontSize: 18, cssStyle: 'font-style: italic' }));

    // --- Construction: free centres and the two circles -------------------------
    const P = board.create('point', [-0.9, 0.4], {
        name: 'P', size: 4, strokeColor: BLUE, fillColor: BLUE, showInfobox: false,
        label: { useMathJax: false, fontSize: 12, offset: [8, -10] }
    });
    const Q = board.create('point', [0.6, 0.4], {
        name: 'Q', size: 4, strokeColor: RED, fillColor: RED, showInfobox: false,
        label: { useMathJax: false, fontSize: 12, offset: [8, -10] }
    });

    // The circles are NOT fixed and have inner points, so the student can grab one anywhere inside
    // it and drag it; JSXGraph then moves its centre point.
    const circA = board.create('circle', [P, RA], {
        strokeColor: BLUE, strokeWidth: 2.5, fillColor: BLUE, fillOpacity: 0.06,
        hasInnerPoints: true, highlight: false
    });
    const circB = board.create('circle', [Q, RB], {
        strokeColor: RED, strokeWidth: 2.5, fillColor: RED, fillOpacity: 0.06,
        hasInnerPoints: true, highlight: false
    });

    // Keep each circle inside xi, whether the student drags the centre or the circle.
    function keepIn(pt, r) {
        pt.moveTo([clamp(pt.X(), X0 + r, X1 - r), clamp(pt.Y(), Y0 + r, Y1 - r)]);
    }
    P.on('drag', () => keepIn(P, RA));
    Q.on('drag', () => keepIn(Q, RB));
    circA.on('drag', () => keepIn(P, RA));
    circB.on('drag', () => keepIn(Q, RB));

    board.create('text', [() => P.X() - 1.3, () => P.Y() + 1.35, 'A'],
        Object.assign({}, TEXT, { fontSize: 20, strokeColor: BLUE, cssStyle: 'font-style: italic' }));
    board.create('text', [() => Q.X() + 0.75, () => Q.Y() + 0.95, 'B'],
        Object.assign({}, TEXT, { fontSize: 20, strokeColor: RED, cssStyle: 'font-style: italic' }));

    // --- Membership tests ---------------------------------------------------------
    let mode = 'union';
    const inA = (x, y) => (x - P.X()) ** 2 + (y - P.Y()) ** 2 < RA * RA;
    const inB = (x, y) => (x - Q.X()) ** 2 + (y - Q.Y()) ** 2 < RB * RB;
    function inSet(x, y) {
        if (x <= X0 || x >= X1 || y <= Y0 || y >= Y1) { return false; }
        switch (mode) {
            case 'union': return inA(x, y) || inB(x, y);
            case 'inter': return inA(x, y) && inB(x, y);
            case 'diffAB': return inA(x, y) && !inB(x, y);
            case 'diffBA': return inB(x, y) && !inA(x, y);
            case 'compA': return !inA(x, y);
            default: return !inB(x, y);           // 'compB'
        }
    }

    // --- Decoration: hatching of the chosen set ------------------------------------
    // Lines y = x - c are sampled; the runs that lie inside the set become segments (NaN-separated).
    const hatch = board.create('curve', [[], []], {
        strokeColor: HATCH, strokeWidth: 1.5, fixed: true, highlight: false, layer: 1
    });
    hatch.hasPoint = () => false;                 // never catch the mouse: drags go to the circles
    hatch.updateDataArray = function () {
        const xs = [], ys = [], h = 0.02;
        for (let c = -10; c <= 10; c += 0.25) {
            let on = false, sx = 0, sy = 0;
            for (let t = X0; t <= X1 + h; t += h) {
                const x = t, y = t - c;
                if (inSet(x, y)) {
                    if (!on) { sx = x; sy = y; on = true; }
                } else if (on) {
                    xs.push(sx, x - h, NaN); ys.push(sy, y - h, NaN); on = false;
                }
            }
            if (on) { xs.push(sx, X1, NaN); ys.push(sy, X1 - c, NaN); }
        }
        this.dataX = xs; this.dataY = ys;
    };

    // --- The elements of xi (fixed, cannot be dragged) ----------------------------
    ELEMENTS.forEach(e => {
        const pt = board.create('point', [e.x, e.y], {
            name: String(e.v), fixed: true, highlight: false, showInfobox: false,
            size: 2, strokeColor: '#222', fillColor: '#222',
            label: { useMathJax: false, fontSize: 14, offset: [5, 6], strokeColor: '#222' }
        });
        pt.hasPoint = () => false;                // a click on an element falls through to the circle
    });

    // --- Dynamic readouts -----------------------------------------------------------
    function roster(test) {
        const vals = ELEMENTS.filter(e => test(e.x, e.y)).map(e => e.v);
        return { list: vals.length ? '{' + vals.join(', ') + '}' : '∅', n: vals.length };
    }
    const NAMES = {
        union: 'A ∪ B', inter: 'A ∩ B', diffAB: 'A − B', diffBA: 'B − A', compA: 'A′', compB: 'B′'
    };
    function words() {
        const d = P.Dist(Q), inside = d <= RA - RB, apart = d >= RA + RB;
        switch (mode) {
            case 'union': return inside ? 'A ∪ B = A, because B lies inside A.'
                                        : 'A ∪ B: the elements in A or in B or in both.';
            case 'inter': return apart ? 'A ∩ B = ∅: the circles do not meet.'
                         : (inside ? 'A ∩ B = B, because B lies inside A.'
                                   : 'A ∩ B: the elements in both A and B.');
            case 'diffAB': return apart ? 'A − B = A: the circles do not meet.'
                                        : 'A − B: the elements in A that are not in B.';
            case 'diffBA': return inside ? 'B − A = ∅, because B lies inside A.'
                                         : 'B − A: the elements in B that are not in A.';
            case 'compA': return 'A′: the elements of ξ that are not in A.';
            default: return 'B′: the elements of ξ that are not in B.';
        }
    }
    board.create('text', [X0, -2.3, () => 'A = ' + roster(inA).list + '      B = ' + roster(inB).list], TEXT);
    board.create('text', [X0, -2.75, words], Object.assign({}, TEXT, { fontSize: 15 }));
    board.create('text', [X0, -3.2, () => {
        const r = roster(inSet);
        return NAMES[mode] + ' = ' + r.list + ',   n(' + NAMES[mode] + ') = ' + r.n;
    }], Object.assign({}, TEXT, { fontSize: 15, strokeColor: HATCH, cssStyle: 'font-weight: bold' }));

    // --- Choosing the operation -------------------------------------------------------
    function setSetOperation(m) { if (NAMES[m]) { mode = m; board.update(); } }
    window.setSetOperation = setSetOperation;     // for PreTeXt controls, if preferred later

    ['union', 'inter', 'diffAB', 'diffBA', 'compA', 'compB'].forEach((m, i) => {
        board.create('button', [X0 + i * 1.55, 3.6, NAMES[m], () => setSetOperation(m)], { fixed: true });
    });

    board.update();
})();
