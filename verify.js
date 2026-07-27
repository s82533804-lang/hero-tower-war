const puppeteer = require('puppeteer');

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.goto('http://localhost:8000/index.html');

    // Wait for the game to initialize
    await page.waitForSelector('.floor');

    // Take initial screenshot
    await page.screenshot({ path: 'initial.png' });

    // Attack Primitive Beast (IQ: 80) - Senku IQ: 100 > 80. Expect win.
    let enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[0].click();
    await wait(500); // wait for update
    await page.screenshot({ path: 'after_attack_1.png' });

    // Attack Nitric Acid (Buff: x2) - Senku IQ: 180 * 2 = 360.
    enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[1].click();
    await wait(500); // wait for update
    await page.screenshot({ path: 'after_attack_2.png' });

    // Attack Tsukasa Guard (IQ: 150) - Senku IQ: 360 > 150. Expect win.
    enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[2].click();
    await wait(500); // wait for update

    // Attack Hyoga (IQ: 350) - Senku IQ: 510 > 350. Expect win.
    enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[3].click();
    await wait(500); // wait for update

    // Attack Revival Fluid (Buff: x1.5) - Senku IQ: 860 * 1.5 = 1290.
    enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[4].click();
    await wait(500); // wait for update

    // Attack Tsukasa Shishio (IQ: 800) - Senku IQ: 1290 > 800. Expect win.
    enemyFloors = await page.$$('#enemy-tower .floor');
    await enemyFloors[5].click();
    await wait(500); // wait for update
    await page.screenshot({ path: 'final_win.png' });

    console.log("Screenshots captured.");

    const message = await page.$eval('#message', el => el.textContent);
    console.log(`Final message: ${message}`);

    await browser.close();
})();
