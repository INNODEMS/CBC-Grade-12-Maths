/*
    The hidden centre (G12 Ch1 Sets, sec-application-of-sets; Core and Essential).
    A three-set survey from real life. The card gives the number in each set, the number in
    EXACTLY two sets and the number in none; the number in all three (x) is hidden.
    Two sliders:
        x      - the number in all three (0 to 3 past the largest possible value, so learners
                 can push a region negative). The "only" regions and "both" counts update live.
        n(xi)  - the survey size. Learners test reports: is there a whole number x that works?
    Three surveys (button "Next survey"): school clubs, farming methods, ways of saving money.
    Buttons "Exactly two" and "Both" hatch the overlap of the first two sets, without and with
    the centre (hatching, not colour alone, so it reads for colour-blind learners and in print).
    Live readouts: the eight regions add up to S - 2x; a tick when that equals n(xi); a warning
    when a region is negative or when no whole-number x can work (the report has a mistake).
    Things to notice: "both" = "exactly two" + x; a larger x makes every "only" region smaller;
    a survey size of the wrong parity has no answer.

    Buttons: JSXGraph's own button elements, so they work inside the PreTeXt slate.
    The shading is also exposed as setOverlapShading('none' | 'exact' | 'both').
*/

(function () {

    const board = JXG.JSXGraph.initBoard('jsxgraph-hidden-centre', {
        boundingbox: [-5, 4.1, 5, -3.4],          // 10 x 7.5 = 4:3, matches aspect="16:12"
        keepaspectratio: true,
        axis: false, grid: false,
        showCopyright: false, showNavigation: false,
        pan: { enabled: false }, zoom: { enabled: false }
    });

    // --- Parameters -------------------------------------------------------------
    const X0 = -4.8, X1 = 1.4, Y0 = -1.4, Y1 = 3.3;   // the rectangle xi (left part of the board)
    const R = 1.25;                                  // radius of each circle
    const C1 = [-2.4, 1.8], C2 = [-1.0, 1.8], C3 = [-1.7, 0.6];
    const COL = ['#c25400', '#1565c0', '#2e7d32'];   // orange, blue, green (Okabe-Ito style)
    const HATCH = '#1f5fa8', BAD = '#c62828', GOOD = '#2e7d32';
    const TEXT = { fixed: true, highlight: false, useMathJax: false, fontSize: 14 };

    // Each survey is designed backwards: the regions are chosen first, the card is computed.
    // r = [only1, only2, only3, ex12, ex13, ex23, all, none]
    const SURVEYS = [
        { title: 'School clubs', sets: [['D', 'Drama'], ['M', 'Music'], ['E', 'Environment']],
          r: [7, 6, 9, 3, 2, 5, 4, 3], who: 'learners' },
        { title: 'Farming methods', sets: [['F', 'Fertiliser'], ['S', 'Certified seed'], ['I', 'Irrigation']],
          r: [14, 9, 3, 10, 4, 5, 6, 4], who: 'farmers' },
        { title: 'Ways of saving', sets: [['M', 'M-Pesa'], ['B', 'Bank account'], ['S', 'SACCO']],
          r: [20, 4, 5, 12, 6, 3, 8, 2], who: 'adults' }
    ];
    let k = 0;            // current survey
    let shade = 'none';   // 'none' | 'exact' | 'both'

    // Card values computed from the hidden regions.
    function card() {
        const s = SURVEYS[k], r = s.r;
        const T = [r[0] + r[3] + r[4] + r[6], r[1] + r[3] + r[5] + r[6], r[2] + r[4] + r[5] + r[6]];
        const ex = [r[3], r[4], r[5]], none = r[7];
        const n = r.reduce((a, b) => a + b, 0);
        const base = [T[0] - ex[0] - ex[1], T[1] - ex[0] - ex[2], T[2] - ex[1] - ex[2]]; // only = base - x
        const S = T[0] + T[1] + T[2] - ex[0] - ex[1] - ex[2] + none;                  // sum = S - 2x
        return { s, T, ex, none, n, base, S, xMax: Math.min(...base) };
    }

    // --- Universal set and circles -----------------------------------------------
    board.create('polygon', [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], {
        fixed: true, highlight: false, fillOpacity: 0, hasInnerPoints: false,
        vertices: { visible: false },
        borders: { strokeColor: '#000000', strokeWidth: 1.5, fixed: true, highlight: false }
    });
    board.create('text', [X0 + 0.12, Y1 - 0.28, 'ξ'],
        Object.assign({}, TEXT, { fontSize: 18, cssStyle: 'font-style: italic' }));

    [C1, C2, C3].forEach((c, i) => {
        const ctr = board.create('point', c, { visible: false, fixed: true });
        const circ = board.create('circle', [ctr, R], {
            strokeColor: COL[i], strokeWidth: 2.5, fillColor: COL[i], fillOpacity: 0.06,
            fixed: true, highlight: false, hasInnerPoints: false
        });
        circ.hasPoint = () => false;
    });
    const letter = i => () => card().s.sets[i][0];
    board.create('text', [-3.6, 2.95, letter(0)],
        Object.assign({}, TEXT, { fontSize: 20, strokeColor: COL[0], cssStyle: 'font-style: italic' }));
    board.create('text', [0.25, 2.95, letter(1)],
        Object.assign({}, TEXT, { fontSize: 20, strokeColor: COL[1], cssStyle: 'font-style: italic' }));
    board.create('text', [-0.35, -0.6, letter(2)],
        Object.assign({}, TEXT, { fontSize: 20, strokeColor: COL[2], cssStyle: 'font-style: italic' }));

    // --- Sliders ------------------------------------------------------------------
    const c0 = card();
    const sx = board.create('slider', [[-4.3, -1.85], [-1.4, -1.85], [0, 0, c0.xMax + 3]], {
        name: 'x (all three)', snapWidth: 1, precision: 0, withTicks: false,
        strokeColor: '#333', fillColor: '#333',
        label: { useMathJax: false, fontSize: 14 },
        baseline: { strokeColor: '#999' }, highline: { strokeColor: HATCH, strokeWidth: 3 }
    });
    const sn = board.create('slider', [[-4.3, -2.35], [-1.4, -2.35], [c0.S - 2 * c0.xMax, c0.n, c0.S]], {
        name: 'n(ξ) survey size', snapWidth: 1, precision: 0, withTicks: false,
        strokeColor: '#333', fillColor: '#333',
        label: { useMathJax: false, fontSize: 14 },
        baseline: { strokeColor: '#999' }, highline: { strokeColor: HATCH, strokeWidth: 3 }
    });
    const X = () => Math.round(sx.Value());
    const N = () => Math.round(sn.Value());

    // --- Region values ------------------------------------------------------------
    // Positions: only1, only2, only3, ex12, ex13, ex23, all, none
    const POS = [[-3.02, 2.17], [-0.38, 2.17], [-1.7, -0.18], [-1.7, 2.46],
                 [-2.56, 0.89], [-0.84, 0.89], [-1.7, 1.39], [-4.25, -1.1]];
    function region(i) {
        const c = card(), x = X();
        if (i < 3) { return c.base[i] - x; }
        if (i < 6) { return c.ex[i - 3]; }
        return i === 6 ? x : c.none;
    }
    POS.forEach((p, i) => {
        board.create('text', [p[0], p[1], () => String(region(i))], Object.assign({}, TEXT, {
            fontSize: i === 6 ? 18 : 16, anchorX: 'middle', anchorY: 'middle',
            strokeColor: () => (region(i) < 0 ? BAD : '#111'),
            cssStyle: i === 6 ? 'font-weight: bold' : ''
        }));
    });

    // --- Decoration: hatching of the overlap of the first two sets ----------------
    const inC = (c, x, y) => (x - c[0]) ** 2 + (y - c[1]) ** 2 < R * R;
    function inShade(x, y) {
        if (shade === 'none') { return false; }
        const both = inC(C1, x, y) && inC(C2, x, y);
        return shade === 'both' ? both : both && !inC(C3, x, y);
    }
    const hatch = board.create('curve', [[], []], {
        strokeColor: HATCH, strokeWidth: 1.5, fixed: true, highlight: false, layer: 1
    });
    hatch.hasPoint = () => false;
    hatch.updateDataArray = function () {
        const xs = [], ys = [], h = 0.02;
        if (shade !== 'none') {
            for (let c = -6; c <= 2; c += 0.18) {
                let on = false, sxp = 0, syp = 0;
                for (let t = -3.2; t <= 0.2 + h; t += h) {
                    const x = t, y = t - c;
                    if (inShade(x, y)) {
                        if (!on) { sxp = x; syp = y; on = true; }
                    } else if (on) {
                        xs.push(sxp, x - h, NaN); ys.push(syp, y - h, NaN); on = false;
                    }
                }
                if (on) { xs.push(sxp, 0.2, NaN); ys.push(syp, 0.2 - c, NaN); }
            }
        }
        this.dataX = xs; this.dataY = ys;
    };

    // --- The survey card (right panel) ------------------------------------------------
    const PX = 1.7;
    const line = (y, f, extra) => board.create('text', [PX, y, f], Object.assign({}, TEXT, extra || {}));
    line(3.15, () => card().s.title + ': ' + N() + ' ' + card().s.who,
        { fontSize: 15, cssStyle: 'font-weight: bold' });
    [0, 1, 2].forEach(i => line(2.7 - 0.4 * i, () => {
        const c = card(); return c.s.sets[i][0] + ' (' + c.s.sets[i][1] + '): ' + c.T[i];
    }, { strokeColor: COL[i] }));
    line(1.4, 'Exactly two:');
    line(1.0, () => {
        const c = card(), L = c.s.sets.map(t => t[0]);
        return L[0] + '&' + L[1] + ' = ' + c.ex[0] + ',  ' + L[0] + '&' + L[2] + ' = ' + c.ex[1] +
               ',  ' + L[1] + '&' + L[2] + ' = ' + c.ex[2];
    });
    line(0.6, () => 'None: ' + card().none);
    line(0.0, () => {
        const c = card(), L = c.s.sets.map(t => t[0]);
        if (shade === 'exact') { return 'Exactly two, ' + L[0] + ' and ' + L[1] + ': ' + c.ex[0]; }
        if (shade === 'both') {
            return 'Both ' + L[0] + ' and ' + L[1] + ': ' + c.ex[0] + ' + x = ' + (c.ex[0] + X());
        }
        return '';
    }, { strokeColor: HATCH, cssStyle: 'font-weight: bold' });

    // --- Live check ---------------------------------------------------------------------
    function status() {
        const c = card(), x = X(), n = N(), sum = c.S - 2 * x;
        const xs = (c.S - n) / 2;
        if (!Number.isInteger(xs) || xs < 0 || xs > c.xMax) {
            return { t: '✗ No whole number x works for n(ξ) = ' + n + ': this report has a mistake.', col: BAD };
        }
        if ([0, 1, 2].some(i => c.base[i] - x < 0)) {
            return { t: '✗ A region is negative, so x cannot be ' + x + '.', col: BAD };
        }
        if (sum === n) { return { t: '✓ The regions add up to ' + n + '. So x = ' + x + '.', col: GOOD }; }
        return sum > n ? { t: 'Too many: the regions add up to more than ' + n + '.', col: '#111' }
                       : { t: 'Too few: the regions add up to less than ' + n + '.', col: '#111' };
    }
    board.create('text', [PX, -1.0, () => 'Regions add up to'], TEXT);
    board.create('text', [PX, -1.4, () => {
        const c = card(); return c.S + ' − 2x = ' + (c.S - 2 * X());
    }], Object.assign({}, TEXT, { fontSize: 16 }));
    board.create('text', [X0, -2.85, () => status().t],
        Object.assign({}, TEXT, { fontSize: 15, strokeColor: () => status().col, cssStyle: 'font-weight: bold' }));
    board.create('text', [X0, -3.2, 'Drag x until the regions add up to n(ξ). Then change n(ξ): which surveys are possible?'],
        Object.assign({}, TEXT, { fontSize: 12, strokeColor: '#555' }));

    // --- Controls -----------------------------------------------------------------------
    function setOverlapShading(m) {
        if (['none', 'exact', 'both'].includes(m)) { shade = m; board.update(); }
    }
    window.setOverlapShading = setOverlapShading;

    function nextSurvey() {
        k = (k + 1) % SURVEYS.length;
        const c = card();
        sn.setMin(c.S - 2 * c.xMax); sn.setMax(c.S); sn.setValue(c.n);
        sx.setMax(c.xMax + 3); sx.setValue(0);
        board.update();
    }

    board.create('button', [X0, 3.75, 'Next survey', nextSurvey], { fixed: true });
    board.create('button', [-2.75, 3.75, 'Exactly two', () => setOverlapShading('exact')], { fixed: true });
    board.create('button', [-1.1, 3.75, 'Both', () => setOverlapShading('both')], { fixed: true });
    board.create('button', [-0.1, 3.75, 'No shading', () => setOverlapShading('none')], { fixed: true });

    board.update();
})();