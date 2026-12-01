const D = window.ESTUDIO_DATA;
const charts = {};

function pct(val) {
    return (val * 100).toFixed(2) + ' %';
}

function num(val, dec = 2) {
    return val === null || val === undefined ? '—' : Number(val).toFixed(dec);
}

function getThemeColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
        text: dark ? '#e2e8f0' : '#1e293b',
        muted: dark ? '#94a3b8' : '#64748b',
        split: dark ? 'rgba(148,163,184,0.15)' : '#e2e8f0',
        bg: 'transparent'
    };
}

function initChart(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    if (charts[id]) charts[id].dispose();
    charts[id] = echarts.init(el);
    return charts[id];
}

// ============================================================================
// POBLAR TODAS LAS TABLAS DE LAS 7 HOJAS
// ============================================================================
function renderTables() {
    // Hoja 1: Etapas y Guía
    document.querySelector('#tabla-etapas tbody').innerHTML = D.lectura.etapas.map(r => `
        <tr><td><strong>${r.etapa}</strong></td><td class="text-end fw-bold">${r.numero}</td><td>${r.criterio}</td></tr>
    `).join('');

    document.querySelector('#tabla-guia tbody').innerHTML = D.lectura.guia_hojas.map(r => `
        <tr><td><strong>${r.hoja}</strong></td><td><span class="badge bg-secondary">${r.poblacion}</span></td><td>${r.contenido}</td></tr>
    `).join('');

    // Hoja 2: Perfil, Rendimiento P6, Aprendizajes e Intensidad P12
    document.querySelector('#tabla-perfil tbody').innerHTML = D.perfil_respuestas.perfil.map(r => `
        <tr><td>${r.caracteristica}</td><td><strong>${r.categoria}</strong></td><td class="text-end">${r.n}</td><td class="text-end">${pct(r.fraccion)}</td></tr>
    `).join('');

    const rP6 = D.perfil_respuestas.rendimiento_p6;
    document.querySelector('#tabla-rendimiento tbody').innerHTML = `
        <tr><th>n</th>${rP6.map(x => `<td>${x.n}</td>`).join('')}</tr>
        <tr><th>%</th>${rP6.map(x => `<td>${(x.fraccion * 100).toFixed(1)}%</td>`).join('')}</tr>
    `;

    document.querySelector('#tabla-intensidad tbody').innerHTML = D.perfil_respuestas.intensidad_p12.map(r => `
        <tr><td>Nivel ${r.nivel} ${r.nivel === 5 ? '(Máximo)' : r.nivel === 1 ? '(Mínimo)' : ''}</td><td class="text-end">${r.n}</td><td class="text-end">${r.total}</td><td class="text-end fw-bold">${pct(r.fraccion)}</td></tr>
    `).join('');

    document.querySelector('#tabla-aprendizajes tbody').innerHTML = D.perfil_respuestas.aprendizajes.map(r => `
        <tr>
            <td><strong>${r.dimension}</strong></td>
            <td class="text-end">${r.nada}</td><td class="text-end">${r.poco}</td><td class="text-end">${r.moderadamente}</td>
            <td class="text-end">${r.bastante}</td><td class="text-end">${r.mucho}</td><td class="text-end fw-bold">${num(r.media, 2)}</td>
        </tr>
    `).join('');

    // Hoja 3: 21 Ítems SISCO
    renderSiscoTable('ALL');

    // Hoja 4: Baremos, Tramos y Percentiles
    document.querySelector('#tabla-baremo-sisco tbody').innerHTML = D.baremos.baremo_sisco.map(r => `
        <tr><td><strong>${r.nivel}</strong></td><td>${r.rango_pct}%</td><td>${r.suma_min}–${r.suma_max}</td><td class="text-end">${r.n}</td><td class="text-end fw-bold">${pct(r.fraccion)}</td></tr>
    `).join('');

    document.querySelector('#tabla-tramos tbody').innerHTML = D.baremos.tramos_ref.map(r => `
        <tr><td>${r.medida}</td><td>${r.tramo}</td><td>${r.minimo} – ${r.maximo}</td><td class="text-end">${r.n}</td><td class="text-end fw-bold">${pct(r.fraccion)}</td></tr>
    `).join('');

    document.querySelector('#tabla-percentiles tbody').innerHTML = D.baremos.percentiles.map(r => `
        <tr>
            <td><strong>${r.medida}</strong></td><td class="text-end">${r.n}</td>
            <td class="text-end">${num(r.p10, 2)}</td><td class="text-end">${num(r.p25, 2)}</td>
            <td class="text-end fw-bold">${num(r.p50, 2)}</td><td class="text-end">${num(r.p75, 2)}</td><td class="text-end">${num(r.p90, 2)}</td>
        </tr>
    `).join('');

    // Hoja 5: Descriptivos
    document.querySelector('#tabla-descriptivos tbody').innerHTML = D.descriptivos.map(r => `
        <tr>
            <td><strong>${r.medida}</strong></td><td class="text-end">${r.n}</td>
            <td class="text-end fw-bold">${num(r.media, 2)}</td><td class="text-end">${num(r.de, 2)}</td>
            <td class="text-end">${num(r.minimo, 2)}</td><td class="text-end">${num(r.p25, 2)}</td>
            <td class="text-end">${num(r.mediana, 2)}</td><td class="text-end">${num(r.p75, 2)}</td>
            <td class="text-end">${num(r.maximo, 2)}</td>
            <td class="text-end fw-bold text-success">${r.alfa ? num(r.alfa, 3) : 'N/A'}</td>
        </tr>
    `).join('');

    // Hoja 6: Normalidad
    document.querySelector('#tabla-normalidad tbody').innerHTML = D.normalidad.map(r => {
        const esNormal = r.p_w >= 0.05;
        return `
        <tr>
            <td><strong>${r.medida}</strong></td><td class="text-end">${r.unicos}</td>
            <td class="text-end">${num(r.w, 4)}</td><td class="text-end">${num(r.p_w, 4)}</td>
            <td class="text-end">${num(r.d, 4)}</td><td class="text-end">${num(r.p_d, 4)}</td>
            <td class="text-end">${num(r.asimetria, 3)}</td>
            <td><span class="badge ${esNormal ? 'bg-success' : 'bg-warning text-dark'}">${esNormal ? 'Normal' : 'No normal'}</span></td>
        </tr>`;
    }).join('');

    // Hoja 7: Correlaciones
    document.querySelector('#tabla-spearman tbody').innerHTML = D.correlaciones.spearman.map(r => `
        <tr>
            <td><strong>${r.par}</strong></td>
            <td class="text-end fw-bold ${r.rho < -0.2 ? 'text-danger' : ''}">${num(r.rho, 3)}</td>
            <td class="text-end">[${num(r.ic_inf, 3)}, ${num(r.ic_sup, 3)}]</td>
            <td class="text-end">${num(r.p_bilateral, 5)}</td>
            <td class="text-end fw-bold">${r.p_holm ? num(r.p_holm, 5) : 'Principal'}</td>
        </tr>
    `).join('');

    document.querySelector('#tabla-kendall tbody').innerHTML = D.correlaciones.kendall.map(r => `
        <tr><td><strong>${r.par}</strong></td><td class="text-end">${r.n}</td><td class="text-end fw-bold">${num(r.tau_b, 4)}</td><td class="text-end">${num(r.p_bilateral, 5)}</td></tr>
    `).join('');
}

function renderSiscoTable(dimFilter) {
    const items = dimFilter === 'ALL' ? D.items_sisco : D.items_sisco.filter(x => x.dimension === dimFilter);
    document.querySelector('#tabla-sisco tbody').innerHTML = items.map(r => `
        <tr>
            <td><strong>${r.item}</strong></td>
            <td><span class="badge ${r.dimension === 'Estresores' ? 'bg-primary' : r.dimension === 'Síntomas' ? 'bg-danger' : 'bg-success'}">${r.dimension}</span></td>
            <td>${r.descripcion}</td>
            <td class="text-end">${r.nunca}</td><td class="text-end">${r.casi_nunca}</td><td class="text-end">${r.rara_vez}</td>
            <td class="text-end">${r.algunas_veces}</td><td class="text-end">${r.casi_siempre}</td><td class="text-end">${r.siempre}</td>
            <td class="text-end fw-bold">${num(r.media, 2)}</td>
            <td class="text-end fw-bold">${pct(r.fraccion_frecuente)}</td>
        </tr>
    `).join('');
}

// ============================================================================
// RENDERIZADO DE TODOS LOS GRÁFICOS INTERACTIVOS ECHARTS
// ============================================================================
function renderAllCharts(siscoFilter = 'ALL') {
    const c = getThemeColors();

    // 1.1 Embudo Muestral
    const cEmbudo = initChart('chart-embudo');
    const etapasEmbudo = D.lectura.etapas.slice(0, 5);
    cEmbudo.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: <b>{c}</b> estudiantes' },
        series: [{
            type: 'funnel',
            left: '8%', right: '8%', top: 15, bottom: 15,
            minSize: '35%', maxSize: '95%',
            sort: 'descending',
            label: { show: true, position: 'inside', formatter: '{b}: {c}', color: '#fff', fontWeight: 'bold' },
            data: etapasEmbudo.map((e, idx) => ({
                value: e.numero,
                name: e.etapa,
                itemStyle: { color: ['#1e3a8a', '#2563eb', '#f59e0b', '#0d9488', '#10b981'][idx] }
            }))
        }]
    });

    // 2.1 Perfil Sociodemográfico
    const cPerfil = initChart('chart-perfil');
    const perfilCats = D.perfil_respuestas.perfil.map(p => `${p.caracteristica}: ${p.categoria}`);
    cPerfil.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '36%', right: '12%', top: 10, bottom: 25 },
        xAxis: { type: 'value', max: 100, axisLabel: { color: c.muted, formatter: '{value}%' }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: perfilCats, axisLabel: { color: c.text, fontSize: 11 } },
        series: [{
            type: 'bar',
            data: D.perfil_respuestas.perfil.map(p => ({
                value: +(p.fraccion * 100).toFixed(2),
                n: p.n,
                itemStyle: { color: p.caracteristica === 'Programa' ? '#2563eb' : p.caracteristica === 'Semestre' ? '#0d9488' : p.caracteristica === 'Edad' ? '#6366f1' : p.caracteristica === 'Trabajo remunerado' ? '#f59e0b' : '#ef4444', borderRadius: [0, 6, 6, 0] }
            })),
            label: { show: true, position: 'right', color: c.text, fontSize: 11, formatter: p => `${p.value}% (n=${p.data.n})` }
        }]
    });

    // 2.2 Rendimiento General P6
    const cRend = initChart('chart-rendimiento');
    cRend.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, top: 25, bottom: 30 },
        xAxis: { type: 'category', data: D.perfil_respuestas.rendimiento_p6.map(x => `Nota ${x.puntaje}`), axisLabel: { color: c.muted, fontSize: 10 } },
        yAxis: { type: 'value', axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        series: [{
            name: 'Estudiantes',
            type: 'bar',
            data: D.perfil_respuestas.rendimiento_p6.map(x => x.n),
            itemStyle: { color: '#2563eb', borderRadius: [6, 6, 0, 0] },
            label: { show: true, position: 'top', color: c.text, fontSize: 11 }
        }]
    });

    // 2.3 Intensidad Estrés P12
    const cInt = initChart('chart-intensidad');
    const intColors = ['#94a3b8', '#38bdf8', '#facc15', '#f97316', '#dc2626'];
    cInt.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, top: 25, bottom: 30 },
        xAxis: { type: 'category', data: D.perfil_respuestas.intensidad_p12.map(x => `Nivel ${x.nivel}`), axisLabel: { color: c.muted } },
        yAxis: { type: 'value', axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        series: [{
            type: 'bar',
            data: D.perfil_respuestas.intensidad_p12.map((x, i) => ({ value: x.n, itemStyle: { color: intColors[i], borderRadius: [6, 6, 0, 0] } })),
            label: { show: true, position: 'top', color: c.text, formatter: p => `${p.value} (${(p.value / 104 * 100).toFixed(1)}%)` }
        }]
    });

    // 2.4 Aprendizajes Percibidos
    const cApr = initChart('chart-aprendizajes');
    const apr = D.perfil_respuestas.aprendizajes;
    cApr.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 0, textStyle: { color: c.text } },
        grid: { left: '26%', right: '6%', top: 38, bottom: 25 },
        xAxis: { type: 'value', max: 106, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', data: apr.map(a => a.dimension), axisLabel: { color: c.text } },
        series: [
            { name: 'Nada', type: 'bar', stack: 'tot', data: apr.map(a => a.nada), itemStyle: { color: '#ef4444' } },
            { name: 'Poco', type: 'bar', stack: 'tot', data: apr.map(a => a.poco), itemStyle: { color: '#f97316' } },
            { name: 'Moderadamente', type: 'bar', stack: 'tot', data: apr.map(a => a.moderadamente), itemStyle: { color: '#3b82f6' } },
            { name: 'Bastante', type: 'bar', stack: 'tot', data: apr.map(a => a.bastante), itemStyle: { color: '#10b981' } },
            { name: 'Mucho', type: 'bar', stack: 'tot', data: apr.map(a => a.mucho), itemStyle: { color: '#047857' } }
        ]
    });

    // 3.1 y 3.2 Ítems SISCO (Con filtro dinámico por dimensión)
    renderSiscoCharts(siscoFilter);

    // 4.1 Baremo SISCO SV-21
    const cBarSisco = initChart('chart-baremo-sisco');
    cBarSisco.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: <b>{c}</b> ({d}%)' },
        legend: { bottom: 0, textStyle: { color: c.text } },
        series: [{
            type: 'pie',
            radius: ['45%', '72%'],
            center: ['50%', '45%'],
            label: { color: c.text, formatter: '{b}\n{d}%' },
            data: D.baremos.baremo_sisco.map((b, i) => ({
                name: `${b.nivel} (${b.rango_pct}%)`,
                value: b.n,
                itemStyle: { color: ['#10b981', '#f59e0b', '#dc2626'][i] }
            }))
        }]
    });

    // 4.2 Tramos de Referencia
    const cTramos = initChart('chart-tramos');
    const tramosLabels = ['Hasta P25', 'Sobre P25 y hasta P75', 'Sobre P75'];
    const rendTramos = D.baremos.tramos_ref.filter(t => t.medida === 'Rendimiento general').map(t => +(t.fraccion * 100).toFixed(2));
    const aprTramos = D.baremos.tramos_ref.filter(t => t.medida === 'Aprendizajes percibidos').map(t => +(t.fraccion * 100).toFixed(2));
    cTramos.setOption({
        tooltip: { trigger: 'axis' },
        legend: { top: 0, textStyle: { color: c.text } },
        grid: { left: 45, right: 20, top: 38, bottom: 30 },
        xAxis: { type: 'category', data: tramosLabels, axisLabel: { color: c.muted, fontSize: 11 } },
        yAxis: { type: 'value', axisLabel: { color: c.muted, formatter: '{value}%' }, splitLine: { lineStyle: { color: c.split } } },
        series: [
            { name: 'Rendimiento general', type: 'bar', data: rendTramos, itemStyle: { color: '#2563eb', borderRadius: [5, 5, 0, 0] } },
            { name: 'Aprendizajes percibidos', type: 'bar', data: aprTramos, itemStyle: { color: '#0d9488', borderRadius: [5, 5, 0, 0] } }
        ]
    });

    // 4.3 Percentiles Locales (Escalas 0-5)
    const cPerc = initChart('chart-percentiles');
    const percSub = D.baremos.percentiles.filter(p => !['Estrés global', 'Rendimiento general'].includes(p.medida));
    cPerc.setOption({
        tooltip: { trigger: 'axis' },
        legend: { top: 0, textStyle: { color: c.text } },
        grid: { left: 45, right: 20, top: 38, bottom: 30 },
        xAxis: { type: 'category', data: ['P10', 'P25', 'P50 (Mediana)', 'P75', 'P90'], axisLabel: { color: c.muted } },
        yAxis: { type: 'value', min: 1, max: 5, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        series: percSub.map(m => ({
            name: m.medida,
            type: 'line',
            smooth: true,
            symbolSize: 8,
            data: [m.p10, m.p25, m.p50, m.p75, m.p90].map(v => +v.toFixed(2))
        }))
    });

    // 5.1 Boxplot Descriptivos (Escalas 0-5)
    const cBox = initChart('chart-boxplot');
    const desc05 = D.descriptivos.filter(d => !['Estrés global', 'Rendimiento general'].includes(d.medida));
    cBox.setOption({
        tooltip: { trigger: 'item' },
        grid: { left: 50, right: 20, top: 25, bottom: 35 },
        xAxis: { type: 'category', data: desc05.map(d => d.medida), axisLabel: { color: c.text } },
        yAxis: { type: 'value', min: 0, max: 5.2, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        series: [{
            name: 'Distribución',
            type: 'boxplot',
            data: desc05.map(d => [d.minimo, d.p25, d.mediana, d.p75, d.maximo].map(v => +v.toFixed(2))),
            itemStyle: { color: 'rgba(37, 99, 235, 0.25)', borderColor: '#2563eb', borderWidth: 2 }
        }]
    });

    // 5.2 Alfa de Cronbach
    const cAlfa = initChart('chart-alfa');
    const alfas = D.descriptivos.filter(d => d.alfa !== null);
    cAlfa.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '34%', right: '14%', top: 15, bottom: 25 },
        xAxis: { type: 'value', min: 0, max: 1, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: alfas.map(a => a.medida), axisLabel: { color: c.text } },
        series: [{
            type: 'bar',
            data: alfas.map(a => +a.alfa.toFixed(3)),
            itemStyle: { color: '#10b981', borderRadius: [0, 6, 6, 0] },
            label: { show: true, position: 'right', color: c.text, formatter: 'α = {c}' }
        }]
    });

    // 6.1 Pruebas de Normalidad (p-valores)
    const cNorm = initChart('chart-normalidad');
    cNorm.setOption({
        tooltip: { trigger: 'axis' },
        legend: { top: 0, textStyle: { color: c.text } },
        grid: { left: '32%', right: '10%', top: 38, bottom: 25 },
        xAxis: { type: 'value', max: 1, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: D.normalidad.map(n => n.medida), axisLabel: { color: c.text, fontSize: 11 } },
        series: [
            { name: 'p Shapiro-Wilk', type: 'bar', data: D.normalidad.map(n => +n.p_w.toFixed(4)), itemStyle: { color: '#3b82f6' } },
            { name: 'p Lilliefors', type: 'bar', data: D.normalidad.map(n => +n.p_d.toFixed(4)), itemStyle: { color: '#8b5cf6' } }
        ]
    });

    // 7.1 Forest Plot Correlaciones Spearman
    const cForest = initChart('chart-forest');
    const sp = D.correlaciones.spearman;
    cForest.setOption({
        tooltip: {
            trigger: 'axis',
            formatter: params => {
                const idx = params[0].dataIndex;
                const item = sp[idx];
                return `<b>${item.par}</b><br>Rho (ρ): <b>${item.rho.toFixed(3)}</b><br>IC 95%: [${item.ic_inf.toFixed(3)}, ${item.ic_sup.toFixed(3)}]<br>p bilateral: ${item.p_bilateral}`;
            }
        },
        grid: { left: '42%', right: '10%', top: 20, bottom: 30 },
        xAxis: { type: 'value', min: -0.6, max: 0.4, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: sp.map(s => s.par), axisLabel: { color: c.text, fontSize: 11 } },
        series: [
            {
                name: 'IC 95%',
                type: 'custom',
                renderItem: (params, api) => {
                    const y = api.coord([0, api.value(0)])[1];
                    const xLow = api.coord([api.value(1), 0])[0];
                    const xHigh = api.coord([api.value(2), 0])[0];
                    return {
                        type: 'line',
                        shape: { x1: xLow, y1: y, x2: xHigh, y2: y },
                        style: { stroke: '#ef4444', lineWidth: 2.5 }
                    };
                },
                data: sp.map((s, idx) => [idx, s.ic_inf, s.ic_sup])
            },
            {
                name: 'Rho',
                type: 'scatter',
                symbolSize: 10,
                data: sp.map(s => +s.rho.toFixed(3)),
                itemStyle: { color: '#1d4ed8' },
                markLine: { silent: true, lineStyle: { color: '#94a3b8', type: 'dashed' }, data: [{ xAxis: 0 }] }
            }
        ]
    });
}

function renderSiscoCharts(dimFilter) {
    const c = getThemeColors();
    const items = dimFilter === 'ALL' ? D.items_sisco : D.items_sisco.filter(x => x.dimension === dimFilter);
    const labels = items.map(i => `${i.item}: ${i.descripcion}`);

    // Gráfico 3.1 Apilado 6 niveles
    const cStack = initChart('chart-sisco-stacked');
    cStack.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 0, textStyle: { color: c.text, fontSize: 11 } },
        grid: { left: '38%', right: '5%', top: 38, bottom: 25 },
        xAxis: { type: 'value', max: 104, axisLabel: { color: c.muted }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: labels, axisLabel: { color: c.text, fontSize: 10.5 } },
        series: [
            { name: 'Nunca', type: 'bar', stack: 's', data: items.map(i => i.nunca), itemStyle: { color: '#94a3b8' } },
            { name: 'Casi nunca', type: 'bar', stack: 's', data: items.map(i => i.casi_nunca), itemStyle: { color: '#38bdf8' } },
            { name: 'Rara vez', type: 'bar', stack: 's', data: items.map(i => i.rara_vez), itemStyle: { color: '#818cf8' } },
            { name: 'Algunas veces', type: 'bar', stack: 's', data: items.map(i => i.algunas_veces), itemStyle: { color: '#facc15' } },
            { name: 'Casi siempre', type: 'bar', stack: 's', data: items.map(i => i.casi_siempre), itemStyle: { color: '#f97316' } },
            { name: 'Siempre', type: 'bar', stack: 's', data: items.map(i => i.siempre), itemStyle: { color: '#dc2626' } }
        ]
    });

    // Gráfico 3.2 Ranking Fracción Frecuente
    const sorted = [...items].sort((a, b) => b.fraccion_frecuente - a.fraccion_frecuente);
    const cRank = initChart('chart-sisco-ranking');
    cRank.setOption({
        tooltip: { trigger: 'axis', formatter: p => `${p[0].name}: <b>${p[0].value}%</b>` },
        grid: { left: '44%', right: '14%', top: 20, bottom: 25 },
        xAxis: { type: 'value', max: 65, axisLabel: { color: c.muted, formatter: '{value}%' }, splitLine: { lineStyle: { color: c.split } } },
        yAxis: { type: 'category', inverse: true, data: sorted.map(i => `${i.item} (${i.descripcion})`), axisLabel: { color: c.text, fontSize: 10.5 } },
        series: [{
            type: 'bar',
            data: sorted.map(i => ({
                value: +(i.fraccion_frecuente * 100).toFixed(2),
                itemStyle: { color: i.dimension === 'Estresores' ? '#2563eb' : i.dimension === 'Síntomas' ? '#dc2626' : '#10b981', borderRadius: [0, 5, 5, 0] }
            })),
            label: { show: true, position: 'right', color: c.text, fontSize: 10.5, formatter: '{c}%' }
        }]
    });
}

// ============================================================================
// CONTROL DE INTERACTIVIDAD, FILTROS Y CAMBIO DE TEMA
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    renderTables();
    renderAllCharts('ALL');

    // Filtro de dimensiones SISCO
    document.querySelectorAll('#siscoFilterGroup button').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#siscoFilterGroup button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const dim = btn.dataset.dim;
            renderSiscoTable(dim);
            renderSiscoCharts(dim);
        });
    });

    // Interruptor Modo Claro / Oscuro
    const themeBtn = document.getElementById('themeToggle');
    themeBtn.addEventListener('click', () => {
        const html = document.documentElement;
        const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', next);
        document.getElementById('themeIcon').className = next === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
        document.getElementById('themeText').textContent = next === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
        const activeDim = document.querySelector('#siscoFilterGroup button.active').dataset.dim;
        renderAllCharts(activeDim);
    });

    // Responsividad automática al redimensionar pantalla
    window.addEventListener('resize', () => {
        Object.values(charts).forEach(ch => ch && ch.resize());
    });
});