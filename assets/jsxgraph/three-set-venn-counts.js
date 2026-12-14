/*
    Three-set Venn counts (G12 Ch1 Sets, sec-venn-diagrams, Venn Diagrams with Three Sets; Core and Essential).
    Regions as in the chapter: 1 A only, 2 A and B only, 3 B only, 4 A and C only, 5 all three,
    6 B and C only, 7 C only, 8 none.

    No typing: everything is controlled by sliders under the diagram.
    The region counts are written large inside their regions, and every total sits on a coloured tag
    beside the circles. Dragging a slider shades (hatched) the regions it affects.

    Mode "Regions → totals": eight sliders set the count in each region; the tags add up
        n(xi), n(A), n(B), n(C), the pair totals, n(A n B n C) and n(A u B u C) as you drag.
        Start: the sample group of act-three-subjects (4, 1, 3, 2, 2, 2, 3, 3) -> 9, 8, 9, 3, 4, 4, 2, 17, 20.
    Mode "Totals → regions": eight sliders set the survey totals; "Next step" fills the regions by the
        five centre-out steps. A negative region turns red: the totals are impossible.
        Start: Crops in Bungoma (65; 35, 29, 24; 15, 11, 10; 6) -> 15, 9, 10, 5, 6, 4, 9, 7.

    Board is square: use aspect="1:1" on the PreTeXt <interactive> and <slate>.
    The two mode buttons and the step buttons are JSXGraph's own button elements.
*/

(function () {

    const board = JXG.JSXGraph.initBoard('jsxgraph-three-set-venn-counts', {
        boundingbox: [-6, 6.4, 6, -5.6],            // 12 x 12: diagram on top, sliders underneath
        keepaspectratio: true,
        axis: false, grid: false,
        showCopyright: false, showNavigation: false,
        pan: { enabled: false }, zoom: { enabled: false }
    });

    // --- Parameters ---------------------------------------------------------------------
    const DY = 1.95;                                   // the diagram is lifted to make room for the sliders
    const X0 = -5.7, X1 = 5.7, Y0 = -3.6 + DY, Y1 = 3.65 + DY;
    const R = 1.95;
    const CEN = [[-1.07, 0.75 + DY], [1.07, 0.75 + DY], [0, -1.08 + DY]];
    const COL = ['#1565c0', '#c62828', '#2e7d32'];      // A blue, B red, C green
    const FILL = ['#bbdefb', '#ffcdd2', '#c8e6c9'];
    const PURPLE = '#6a1b9a', AMBER = '#ef6c00', INK = '#222', BROWN = '#5d4037';
    const POS = [[-2.0, 1.3], [0, 1.75], [2.0, 1.3], [-1.25, -0.55], [0, 0.15], [1.25, -0.55], [0, -2.15], [4.3, 0.6]]
        .map(p => [p[0], p[1] + DY]);
    const WORDS = ['in A only', 'in A and B only', 'in B only', 'in A and C only',
                   'in all three sets', 'in B and C only', 'in C only', 'in none of the sets'];
    const TAGS = [
        { lab: 'n(ξ)',         at: [-4.9, 3.25],  col: INK,    reg: [1, 2, 3, 4, 5, 6, 7, 8] },
        { lab: 'n(A)',         at: [-5.5, 2.35],  col: COL[0], reg: [1, 2, 4, 5] },
        { lab: 'n(B)',         at: [3.2, 2.35],   col: COL[1], reg: [2, 3, 5, 6] },
        { lab: 'n(C)',         at: [1.75, -3.25], col: COL[2], reg: [4, 5, 6, 7] },
        { lab: 'n(A ∩ B)',     at: [-0.95, 3.25], col: PURPLE, reg: [2, 5] },
        { lab: 'n(A ∩ C)',     at: [-5.5, -1.75], col: PURPLE, reg: [4, 5] },
        { lab: 'n(B ∩ C)',     at: [3.2, -1.75],  col: PURPLE, reg: [5, 6] },
        { lab: 'n(A ∩ B ∩ C)', at: [-5.5, -2.65], col: PURPLE, reg: [5] }
    ].map(t => Object.assign(t, { at: [t.at[0], t.at[1] + DY] }));
    const UNION = { lab: 'n(A ∪ B ∪ C)', at: [2.9, -2.65 + DY], col: AMBER, reg: [1, 2, 3, 4, 5, 6, 7] };
    const FS = Math.round(Math.max(11, Math.min(16, board.canvasWidth / 40)));   // smaller text on phones
    const T = o => Object.assign({ fixed: true, highlight: false, useMathJax: false, fontSize: FS }, o || {});
    const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

    // --- State ------------------------------------------------------------------------------
    let mode = 'regions';
    let shadeList = [];
    let hint = null;          // two lines of explanation for the last slider dragged
    let step = 0;

    // --- The diagram ---------------------------------------------------------------------
    board.create('polygon', [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], {
        fixed: true, highlight: false, fillColor: '#fffdf5', fillOpacity: 1, hasInnerPoints: false,
        vertices: { visible: false },
        borders: { strokeColor: INK, strokeWidth: 2, fixed: true, highlight: false }
    });
    CEN.forEach((c, i) => board.create('circle', [c, R], {
        fixed: true, highlight: false, strokeColor: COL[i], strokeWidth: 3,
        fillColor: FILL[i], fillOpacity: 0.45, hasInnerPoints: false
    }));
    // Names of the universal set and the three sets, written large beside their outlines.
    const NAME = { fixed: true, highlight: false, useMathJax: false, anchorX: 'middle', anchorY: 'middle',
                   cssStyle: 'font-style: italic; font-weight: bold; font-family: serif;' };
    board.create('text', [X0 + 0.3, Y1 - 0.35, 'ξ'], Object.assign({}, NAME, { fontSize: 26, strokeColor: INK }));
    [[-2.75, 4.35, 'A'], [2.75, 4.35, 'B'], [-1.75, -0.85, 'C']].forEach((l, i) =>
        board.create('text', l, Object.assign({}, NAME, { fontSize: 28, strokeColor: COL[i] })));

    // --- Shading -----------------------------------------------------------------------------
    const inside = (k, x, y) => (x - CEN[k][0]) ** 2 + (y - CEN[k][1]) ** 2 < R * R;
    function regionAt(x, y) {
        const a = inside(0, x, y), b = inside(1, x, y), c = inside(2, x, y);
        return a ? (b ? (c ? 5 : 2) : (c ? 4 : 1)) : (b ? (c ? 6 : 3) : (c ? 7 : 8));
    }
    const STEP_REGIONS = [[], [5], [2, 4, 6], [1, 3, 7], [8], []];
    const shaded = () => (mode === 'totals' && step > 0) ? STEP_REGIONS[step] : shadeList;
    const hatch = board.create('curve', [[], []], {
        strokeColor: AMBER, strokeWidth: 2.5, fixed: true, highlight: false, layer: 3
    });
    hatch.hasPoint = () => false;
    hatch.updateDataArray = function () {
        const xs = [], ys = [], h = 0.02, want = shaded();
        if (want.length) {
            const yes = (x, y) => x > X0 && x < X1 && y > Y0 && y < Y1 && want.indexOf(regionAt(x, y)) >= 0;
            for (let c = -15; c <= 15; c += 0.3) {
                let on = false, sx = 0, sy = 0;
                for (let t = X0; t <= X1 + h; t += h) {
                    const x = t, y = t - c;
                    if (yes(x, y)) { if (!on) { sx = x; sy = y; on = true; } }
                    else if (on) { xs.push(sx, x - h, NaN); ys.push(sy, y - h, NaN); on = false; }
                }
                if (on) { xs.push(sx, X1, NaN); ys.push(sy, X1 - c, NaN); }
            }
        }
        this.dataX = xs; this.dataY = ys;
    };

    // --- Sliders ------------------------------------------------------------------------------
    // Two columns of four, under the diagram. Each slider's label shows its name and value.
    const SLOT = i => {
        const x = i < 4 ? -5.6 : 0.4, y = -2.75 - 0.75 * (i % 4);
        return [[x, y], [x + 2.6, y]];
    };
    function makeSlider(i, name, min, start, max, colour, onDrag) {
        const s = board.create('slider', [SLOT(i)[0], SLOT(i)[1], [min, start, max]], {
            name: name, snapWidth: 1, precision: 0, withTicks: false,
            size: 7, fillColor: colour, strokeColor: colour, highlight: false,
            baseline: { strokeColor: '#cfd8dc', strokeWidth: 5 },
            highline: { strokeColor: colour, strokeWidth: 5 },
            label: { fontSize: FS, strokeColor: colour, useMathJax: false, cssStyle: 'font-weight: bold;' }
        });
        s.on('drag', () => { onDrag(); board.update(); });
        return s;
    }
    function showSlider(s, v) {
        [s, s.baseline, s.highline, s.label].forEach(e => { if (e) { e.setAttribute({ visible: v }); } });
    }
    const val = s => Math.round(s.Value());

    // Mode 1: one slider per region.
    const PRESET_REGIONS = [4, 1, 3, 2, 2, 2, 3, 3];
    const totalsWith = k => TAGS.filter((t, i) => i > 0 && t.reg.indexOf(k) >= 0).map(t => t.lab);
    const regionSlider = PRESET_REGIONS.map((v, i) => makeSlider(i, 'Region ' + (i + 1), 0, v, 12, BROWN, () => {
        shadeList = [i + 1];
        hint = ['Region ' + (i + 1) + ': ' + WORDS[i] + '.',
            i < 7 ? 'Changing it changes ' + andList(totalsWith(i + 1)) + '.' : 'Changing it changes only n(ξ).'];
    }));
    const r = k => val(regionSlider[k - 1]);
    const sumOf = list => list.reduce((s, k) => s + r(k), 0);

    // Mode 2: one slider per survey total.
    const PRESET_TOTALS = [65, 35, 29, 24, 15, 11, 10, 6];
    const MAX_TOTALS = [100, 60, 60, 60, 30, 30, 30, 15];
    const totalSlider = TAGS.map((t, i) => makeSlider(i, t.lab, 0, PRESET_TOTALS[i], MAX_TOTALS[i], t.col, () => {
        step = 0;
        shadeList = t.reg;
        hint = [t.lab + ' counts everything in the shaded ' + (t.reg.length > 1 ? 'regions ' : 'region ') +
            andList(t.reg.map(String)) + '.' + (t.reg.length === 2 ? ' It includes the centre, region 5.' : ''),
            'Then press "Next step" to fill the diagram from the centre out.'];
    }));
    const tv = i => val(totalSlider[i]);

    function fromTotals() {
        const [U, A, B, C, AB, AC, BC, ABC] = [0, 1, 2, 3, 4, 5, 6, 7].map(tv), g = [];
        g[5] = ABC;
        g[2] = AB - ABC; g[4] = AC - ABC; g[6] = BC - ABC;
        g[1] = A - g[2] - g[4] - g[5]; g[3] = B - g[2] - g[6] - g[5]; g[7] = C - g[4] - g[6] - g[5];
        g[8] = U - (g[1] + g[2] + g[3] + g[4] + g[5] + g[6] + g[7]);
        return g;
    }
    const STEP_OF = [0, 3, 2, 3, 2, 1, 2, 3, 4];
    const filled = k => step >= STEP_OF[k];

    // --- Numbers inside the diagram -----------------------------------------------------------
    // The count in each region, written large.
    POS.forEach((p, i) => board.create('text', [p[0], p[1], () => {
        const k = i + 1;
        if (mode === 'regions') { return String(r(k)); }
        return filled(k) ? String(fromTotals()[k]) : '?';
    }], T({
        fontSize: FS + 8, anchorX: 'middle', anchorY: 'middle', cssStyle: 'font-weight: bold;',
        strokeColor: () => {
            const k = i + 1;
            if (mode === 'regions') { return INK; }
            return !filled(k) ? '#9e9e9e' : (fromTotals()[k] < 0 ? '#d50000' : INK);
        }
    })));
    // The totals on coloured tags beside the circles.
    TAGS.forEach((t, i) => board.create('text', [t.at[0], t.at[1], () =>
        t.lab + ' = ' + (mode === 'regions' ? sumOf(t.reg) : tv(i))], T({ strokeColor: t.col, cssStyle: 'font-weight: bold;' })));
    board.create('text', [UNION.at[0], UNION.at[1], () => mode === 'regions' ? UNION.lab + ' = ' + sumOf(UNION.reg) : ''],
        T({ strokeColor: UNION.col, cssStyle: 'font-weight: bold;' }));

    // --- Messages between the diagram and the sliders --------------------------------------
    function stepMessage() {
        const t = [0, 1, 2, 3, 4, 5, 6, 7].map(tv), g = fromTotals();
        switch (step) {
            case 0: return hint || ['Drag a slider to set a survey total and see which regions it covers.',
                'Then press "Next step" to fill the diagram from the centre out.'];
            case 1: return ['Step 1: the centre (region 5) is n(A ∩ B ∩ C) = ' + g[5] + '.', 'It is the only number not mixed with any other.'];
            case 2: return ['Step 2: each pair total includes the centre, so take it away.',
                'Region 2 = ' + t[4] + ' − ' + g[5] + ' = ' + g[2] + ',  region 4 = ' + t[5] + ' − ' + g[5] + ' = ' + g[4] +
                ',  region 6 = ' + t[6] + ' − ' + g[5] + ' = ' + g[6] + '.'];
            case 3: return ['Step 3: "only" = set total − its two "exactly two" regions − centre.',
                'Region 1 = ' + t[1] + ' − ' + g[2] + ' − ' + g[4] + ' − ' + g[5] + ' = ' + g[1] +
                ',  region 3 = ' + t[2] + ' − ' + g[2] + ' − ' + g[6] + ' − ' + g[5] + ' = ' + g[3] +
                ',  region 7 = ' + t[3] + ' − ' + g[4] + ' − ' + g[6] + ' − ' + g[5] + ' = ' + g[7] + '.'];
            case 4: return ['Step 4: none (region 8) = n(ξ) − the seven inner regions.',
                'Region 8 = ' + t[0] + ' − ' + (t[0] - g[8]) + ' = ' + g[8] + '.'];
            default: {
                const neg = [1, 2, 3, 4, 5, 6, 7, 8].filter(k => g[k] < 0);
                if (neg.length) {
                    return ['Region ' + andList(neg.map(String)) + (neg.length > 1 ? ' are' : ' is') + ' negative (in red).',
                        'No region can be negative, so these survey totals are impossible.'];
                }
                return ['Step 5: check. n(A) = ' + (g[1] + g[2] + g[4] + g[5]) + ', n(B) = ' + (g[2] + g[3] + g[5] + g[6]) +
                    ', n(C) = ' + (g[4] + g[5] + g[6] + g[7]) + ': they match the survey. Done!', ''];
            }
        }
    }
    const msg = () => mode === 'regions'
        ? (hint || ['Drag a slider to change the count in a region, and watch the totals change.', ''])
        : stepMessage();
    [-1.95, -2.3].forEach((y, i) => board.create('text', [X0, y, () => msg()[i] || ''],
        T({ fontSize: FS - 1, strokeColor: i === 0 ? INK : '#455a64' })));

    // --- Buttons ---------------------------------------------------------------------------
    function setMode(m) {
        mode = m; step = 0; shadeList = []; hint = null;
        regionSlider.forEach(s => showSlider(s, m === 'regions'));
        totalSlider.forEach(s => showSlider(s, m === 'totals'));
        nextBtn.setAttribute({ visible: m === 'totals' });
        againBtn.setAttribute({ visible: m === 'totals' });
        board.update();
    }
    board.create('button', [X0, 6.05, 'Regions → totals', () => setMode('regions')], { fixed: true });
    board.create('button', [X0 + 3.1, 6.05, 'Totals → regions', () => setMode('totals')], { fixed: true });
    const nextBtn = board.create('button', [1.9, 6.05, 'Next step ▶', () => {
        if (step < 5) { step += 1; shadeList = []; board.update(); }
    }], { fixed: true });
    const againBtn = board.create('button', [3.95, 6.05, 'Start again', () => {
        step = 0; shadeList = []; hint = null; board.update();
    }], { fixed: true });

    setMode('regions');
})();