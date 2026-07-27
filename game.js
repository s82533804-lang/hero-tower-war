let senkuIQ = 100;
let enemyTowerData = [];
let gameActive = true;

const initialSenkuIQ = 100;
const enemyTowerBlueprint = [
    { type: 'enemy', name: 'Primitive Beast', value: 80 },
    { type: 'buff', name: 'Nitric Acid', value: 2 }, // Multiplier
    { type: 'enemy', name: 'Tsukasa Guard', value: 150 },
    { type: 'enemy', name: 'Hyoga', value: 350 },
    { type: 'buff', name: 'Revival Fluid', value: 1.5 }, // Multiplier
    { type: 'enemy', name: 'Tsukasa Shishio', value: 800 }
];

function initGame() {
    senkuIQ = initialSenkuIQ;
    gameActive = true;
    // Clone blueprint
    enemyTowerData = enemyTowerBlueprint.map(floor => ({ ...floor, defeated: false }));

    document.getElementById('reset-btn').style.display = 'none';
    updateMessage('Select an enemy floor to attack!', '');
    renderPlayerTower();
    renderEnemyTower();
}

function renderPlayerTower() {
    const iqDisplay = document.getElementById('senku-iq');
    iqDisplay.textContent = `IQ: ${Math.floor(senkuIQ)}`;
}

function renderEnemyTower() {
    const enemyTower = document.getElementById('enemy-tower');
    enemyTower.innerHTML = ''; // Clear current floors

    enemyTowerData.forEach((floor, index) => {
        const floorElement = document.createElement('div');
        floorElement.className = `floor ${floor.type} ${floor.defeated ? 'disabled' : ''}`;

        let valueText = '';
        if (floor.type === 'enemy') {
            valueText = `IQ: ${floor.value}`;
        } else if (floor.type === 'buff') {
            valueText = `x${floor.value}`;
        }

        floorElement.innerHTML = `
            <div class="entity-name">${floor.name}</div>
            <div class="iq-value">${floor.defeated ? 'Defeated' : valueText}</div>
        `;

        if (!floor.defeated && gameActive) {
            floorElement.onclick = () => attackFloor(index);
        }

        enemyTower.appendChild(floorElement);
    });
}

function attackFloor(index) {
    if (!gameActive) return;

    const target = enemyTowerData[index];

    if (target.type === 'enemy') {
        if (senkuIQ > target.value) {
            // Win
            senkuIQ += target.value;
            target.defeated = true;
            updateMessage(`Senku defeated ${target.name} and absorbed their knowledge!`, 'win-text');
        } else {
            // Lose
            gameActive = false;
            updateMessage(`Senku's IQ was too low! Defeated by ${target.name}.`, 'lose-text');
            document.getElementById('reset-btn').style.display = 'block';
        }
    } else if (target.type === 'buff') {
        // Apply buff
        senkuIQ = Math.floor(senkuIQ * target.value);
        target.defeated = true;
        updateMessage(`Senku discovered ${target.name}! IQ multiplied by ${target.value}.`, 'win-text');
    }

    renderPlayerTower();
    renderEnemyTower();

    checkWinCondition();
}

function checkWinCondition() {
    if (!gameActive) return;

    const allDefeated = enemyTowerData.every(floor => floor.defeated);
    if (allDefeated) {
        gameActive = false;
        updateMessage('Ten Billion Percent Victory! Senku conquered the Stone World Tower!', 'win-text');
        document.getElementById('reset-btn').style.display = 'block';
    }
}

function updateMessage(text, className) {
    const msgBox = document.getElementById('message');
    msgBox.textContent = text;
    msgBox.className = `message-box ${className}`;
}

// Initialize on load
window.onload = initGame;