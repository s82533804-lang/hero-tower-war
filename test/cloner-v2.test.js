const assert = require('assert');

// Global mock setup
let originalWindow = global.window;
let originalDocument = global.document;
let originalConsoleLog = console.log;

describe('loadJS Tests', () => {
    let mockScriptElement;
    let appendedScripts;
    let loggedMessages;
    let windowEventListeners;

    beforeEach(() => {
        // Reset states
        appendedScripts = [];
        loggedMessages = [];
        windowEventListeners = {};

        // Mock console.log
        console.log = (...args) => {
            loggedMessages.push(args.join(' '));
        };

        // Mock window object
        global.window = {
            open: () => {},
            addEventListener: (event, callback) => {
                windowEventListeners[event] = callback;
            }
        };

        // Mock element returned by document.createElement
        mockScriptElement = {
            attributes: {},
            listeners: {},
            setAttribute: function(name, val) {
                this.attributes[name] = val;
            },
            addEventListener: function(event, callback) {
                this.listeners[event] = callback;
            }
        };

        // Mock document object
        global.document = {
            createElement: (tag) => {
                if (tag === 'script') {
                    return mockScriptElement;
                }
                return {};
            },
            body: {
                appendChild: (el) => {
                    appendedScripts.push(el);
                }
            }
        };
    });

    afterEach(() => {
        // Restore original globals
        global.window = originalWindow;
        global.document = originalDocument;
        console.log = originalConsoleLog;
    });

    it('should create script element and set standard attributes', () => {
        // Require the file under test (it will execute and use our mock window/document)
        // Since we may run multiple tests, delete from require cache to ensure fresh execution
        delete require.cache[require.resolve('../patch/cloner-v2.js')];
        const { loadJS } = require('../patch/cloner-v2.js');

        loadJS('https://example.com/test.js');

        assert.strictEqual(appendedScripts.length, 1, 'Should append 1 script element');
        const script = appendedScripts[0];
        assert.strictEqual(script.attributes['src'], 'https://example.com/test.js');
        assert.strictEqual(script.attributes['type'], 'text/javascript');
        assert.strictEqual(script.attributes['async'], true);
    });

    it('should support custom async parameter', () => {
        delete require.cache[require.resolve('../patch/cloner-v2.js')];
        const { loadJS } = require('../patch/cloner-v2.js');

        loadJS('https://example.com/test-sync.js', false);

        assert.strictEqual(appendedScripts.length, 1);
        const script = appendedScripts[0];
        assert.strictEqual(script.attributes['async'], false);
    });

    it('should log "ubg235 served!" on script load event', () => {
        delete require.cache[require.resolve('../patch/cloner-v2.js')];
        const { loadJS } = require('../patch/cloner-v2.js');

        loadJS('https://example.com/test.js');

        const script = appendedScripts[0];
        assert.ok(script.listeners['load'], 'Should register a "load" event listener');

        // Trigger the load event
        script.listeners['load']();

        assert.deepStrictEqual(loggedMessages, ['ubg235 served!']);
    });

    it('should log "ubg235 error!" on script error event', () => {
        delete require.cache[require.resolve('../patch/cloner-v2.js')];
        const { loadJS } = require('../patch/cloner-v2.js');

        loadJS('https://example.com/test.js');

        const script = appendedScripts[0];
        assert.ok(script.listeners['error'], 'Should register an "error" event listener');

        // Trigger the error event
        script.listeners['error']();

        assert.deepStrictEqual(loggedMessages, ['ubg235 error!']);
    });

    it('should register load window listener and trigger loadJS on window load', () => {
        delete require.cache[require.resolve('../patch/cloner-v2.js')];
        require('../patch/cloner-v2.js');

        // Verify "load" event was registered on window
        assert.ok(windowEventListeners['load'], 'Should register load event on window');

        // Clear appends to verify the call from the event listener
        appendedScripts = [];

        // Trigger the window load listener
        windowEventListeners['load']();

        assert.strictEqual(appendedScripts.length, 1);
        const script = appendedScripts[0];
        assert.strictEqual(script.attributes['src'], 'https://ubg235.pages.dev/js/ubg235_game_v1.js');
        assert.strictEqual(script.attributes['type'], 'text/javascript');
        assert.strictEqual(script.attributes['async'], true);
    });
});
