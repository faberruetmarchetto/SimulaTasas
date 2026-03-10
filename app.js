let calcType = 'forward';
let tnaCount = 3;

function formatCurrency(value) {
    return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(value);
}

function setCalcType(type) {
    calcType = type;
    
    document.querySelectorAll('.calc-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === type);
    });

    const amountLabel = document.getElementById('amount-label');
    const targetGroup = document.getElementById('target-group');
    const resultLabel = document.getElementById('result-label');

    if (type === 'forward') {
        amountLabel.textContent = 'Monto Inicial';
        targetGroup.style.display = 'none';
        resultLabel.textContent = 'Monto Final';
    } else {
        amountLabel.textContent = 'Monto Inicial (opcional)';
        targetGroup.style.display = 'block';
        resultLabel.textContent = 'Monto Inicial Requerido';
    }

    document.getElementById('results-card').style.display = 'none';
    document.getElementById('empty-state').style.display = 'block';
}

function addTna() {
    tnaCount++;
    const tnaList = document.getElementById('tna-list');
    const tnaItem = document.createElement('div');
    tnaItem.className = 'tna-item';
    tnaItem.innerHTML = `
        <span class="tna-label">TNA ${tnaCount}</span>
        <div class="percent-input">
            <input type="number" class="tna-input" placeholder="0" min="0" max="100" step="0.01">
        </div>
        <button class="btn btn-danger" onclick="removeTna(this)" title="Eliminar">✕</button>
    `;
    tnaList.appendChild(tnaItem);
}

function removeTna(btn) {
    const items = document.querySelectorAll('.tna-item');
    if (items.length > 1) {
        btn.parentElement.remove();
        reindexTnas();
    }
}

function reindexTnas() {
    const items = document.querySelectorAll('.tna-item');
    items.forEach((item, index) => {
        item.querySelector('.tna-label').textContent = `TNA ${index + 1}`;
    });
    tnaCount = items.length;
}

function getTnas() {
    const inputs = document.querySelectorAll('.tna-input');
    const tnas = [];
    inputs.forEach(input => {
        const value = parseFloat(input.value);
        if (!isNaN(value) && value > 0) {
            tnas.push(value);
        }
    });
    return tnas;
}

function getMonthsFromPeriod() {
    const period = parseFloat(document.getElementById('period').value);
    const unit = document.getElementById('period-unit').value;
    
    if (!period || period <= 0) return 0;

    switch (unit) {
        case 'days':
            return period / 30;
        case 'years':
            return period * 12;
        default:
            return period;
    }
}

function getPeriodLabel() {
    const period = parseFloat(document.getElementById('period').value);
    const unit = document.getElementById('period-unit').value;
    const periodText = period === 1 ? '' : 's';
    
    switch (unit) {
        case 'days':
            return `${period} día${periodText}`;
        case 'years':
            return `${period} año${periodText}`;
        default:
            return `${period} mes${periodText}`;
    }
}

function calculateSimpleInterest(principal, tna, months) {
    const monthlyRate = tna / 12 / 100;
    const interest = principal * monthlyRate * months;
    return {
        final: principal + interest,
        interest: interest
    };
}

function calculateReverse(targetAmount, tna, months) {
    const monthlyRate = tna / 12 / 100;
    const requiredPrincipal = targetAmount / (1 + monthlyRate * months);
    return {
        principal: requiredPrincipal,
        interest: targetAmount - requiredPrincipal
    };
}

function calculate() {
    const tnas = getTnas();
    
    if (tnas.length === 0) {
        alert('Por favor, ingresá al menos una tasa TNA');
        return;
    }

    const months = getMonthsFromPeriod();
    if (!months || months <= 0) {
        alert('Por favor, ingresá un plazo válido');
        return;
    }

    const periodLabel = getPeriodLabel();
    let results = [];

    if (calcType === 'forward') {
        const amount = parseFloat(document.getElementById('amount').value);
        if (!amount || amount <= 0) {
            alert('Por favor, ingresá un monto inicial válido');
            return;
        }

        results = tnas.map(tna => {
            const calc = calculateSimpleInterest(amount, tna, months);
            return {
                tna: tna,
                result: calc.final,
                interest: calc.interest,
                displayResult: formatCurrency(calc.final)
            };
        });
    } else {
        const target = parseFloat(document.getElementById('target').value);
        const initialAmount = parseFloat(document.getElementById('amount').value) || 0;

        if (!target || target <= 0) {
            alert('Por favor, ingresá un monto objetivo válido');
            return;
        }

        results = tnas.map(tna => {
            const calc = calculateReverse(target, tna, months);
            return {
                tna: tna,
                result: calc.principal,
                interest: calc.interest,
                displayResult: formatCurrency(calc.principal),
                hasInitial: initialAmount > 0
            };
        });

        if (initialAmount > 0) {
            results = results.map(r => ({
                ...r,
                meetsTarget: r.result <= initialAmount,
                displayResult: formatCurrency(r.result) + (r.result <= initialAmount ? ' ✓' : '')
            }));
        }
    }

    const sortedByResult = [...results].sort((a, b) => calcType === 'forward' ? b.result - a.result : a.result - b.result);
    const bestTna = sortedByResult[0].tna;
    const worstTna = sortedByResult[sortedByResult.length - 1].tna;

    const resultLabel = calcType === 'forward' 
        ? `Monto Final (${periodLabel})` 
        : `Monto Inicial Requerido (${periodLabel})`;
    document.getElementById('result-label').textContent = resultLabel;

    const tbody = document.getElementById('results-body');
    tbody.innerHTML = results.map(r => {
        const isBest = r.tna === bestTna;
        const isWorst = r.tna === worstTna && tnas.length > 1;
        let resultClass = '';
        if (calcType === 'forward') {
            resultClass = isBest ? 'best-rate' : (isWorst ? 'worst-rate' : '');
        } else {
            resultClass = isBest ? 'best-rate' : (isWorst ? 'worst-rate' : '');
        }

        return `
            <tr class="${isBest ? 'highlight-row' : ''}">
                <td class="tna-value">${r.tna.toFixed(2)}%</td>
                <td class="result-value ${resultClass}">${r.displayResult}</td>
                <td>${formatCurrency(r.interest)}</td>
            </tr>
        `;
    }).join('');

    document.getElementById('results-card').style.display = 'block';
    document.getElementById('empty-state').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.tna-input').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                calculate();
            }
        });
    });

    document.getElementById('amount').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') calculate();
    });
    document.getElementById('period').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') calculate();
    });
    document.getElementById('target').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') calculate();
    });
});
