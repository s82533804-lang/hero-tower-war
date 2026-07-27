/**
 * @jest-environment jsdom
 */

const { setLoadingDisplay } = require('./main.js');

describe('setLoadingDisplay', () => {
    let splash;
    let progressBar;
    let registeredCallback;

    beforeEach(() => {
        // Reset/Mock DOM environment
        document.body.innerHTML = `
            <div id="splash" style="display: none;">
                <div class="progress-bar span-container">
                    <span style="width: 10%"></span>
                </div>
            </div>
        `;

        splash = document.getElementById('splash');
        progressBar = splash.querySelector('.progress-bar span');

        // Mock global cocos2d-js namespaces and objects (cc)
        global.cc = {
            Director: {
                EVENT_AFTER_SCENE_LAUNCH: 'event_after_scene_launch'
            },
            director: {
                once: jest.fn((event, callback) => {
                    registeredCallback = callback;
                })
            }
        };
    });

    afterEach(() => {
        delete global.cc;
        jest.clearAllMocks();
    });

    test('should initialize splash display block and progress bar style width to 0%', () => {
        const onProgress = setLoadingDisplay();

        expect(splash.style.display).toBe('block');
        expect(progressBar.style.width).toBe('0%');
        expect(typeof onProgress).toBe('function');
    });

    test('should update progress bar width correctly inside onProgress', () => {
        const onProgress = setLoadingDisplay();

        // Simulate progress update: 3 finished, 4 total (75%)
        onProgress(3, 4);
        // Note: some DOM parsers / style setters in jsdom might normalize "75.00%" to "75%"
        expect(progressBar.style.width === '75.00%' || progressBar.style.width === '75%').toBe(true);

        // Simulate progress update: 1 finished, 3 total (33.33%)
        onProgress(1, 3);
        expect(progressBar.style.width).toBe('33.33%');
    });

    test('should hide the splash screen when EVENT_AFTER_SCENE_LAUNCH fires', () => {
        setLoadingDisplay();

        expect(cc.director.once).toHaveBeenCalledWith(
            cc.Director.EVENT_AFTER_SCENE_LAUNCH,
            expect.any(Function)
        );

        // Verify splash is initially visible
        expect(splash.style.display).toBe('block');

        // Trigger the callback registered in cc.director.once
        expect(registeredCallback).toBeDefined();
        registeredCallback();

        // Verify splash display transitions to none
        expect(splash.style.display).toBe('none');
    });

    test('should still initialize even if progressBar is not present in DOM', () => {
        // Remove the progress bar from DOM
        progressBar.remove();

        const onProgress = setLoadingDisplay();

        expect(splash.style.display).toBe('block');
        expect(typeof onProgress).toBe('function');

        // onProgress should execute without errors even if progressBar does not exist
        expect(() => onProgress(1, 2)).not.toThrow();
    });
});
