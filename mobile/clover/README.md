# Clover Clinic

The embedded arcade loads the bundled Three.js renderer in gardenRenderer.ts. Rebuild after editing garden.js by running npm ci and npm run build in this directory. No game asset server is needed.

Garden state is stored in the arcade progress object. Free play and chapter mode share crops, the basket and visitor unlocks. Chapter mode uses the existing arcade cards and saves points per level. During review, wrong answers keep the crop. Only successful delivery consumes it. The chapter finale uses a mixed deck.

Try the Free garden button after opening Clover Clinic, or use ?garden=1 in the hosted arcade. Tap a seed type, tap an empty bed, then tap the sprout to water it. Tap ripe food to harvest. The moon button changes lighting. When WebGL 2 is unavailable the game uses HTML bed buttons.

## Clover Bay

Open Clover Clinic and select Clover Bay, or use `?village=1`. The world needs WebGL 2. The manual clock advances by tapping the day in the top bar. Four days make a season. Trees and rocks replenish after 35 seconds or overnight. The player can move buildings and recycle decorations. The map lists destinations and uses a grid search to reach them.

The town saves locally in `stats.village`. Chapter wins provide one-time study grants. No access to the source bank is required for town play. Quest completion is independent of academic progress. The code for the scene and UI lives in town.js and villageUI.js. village.css is inlined into games.ts when the arcade is packaged. The renderer build updates the JS bundle only.

With Playwright and Chromium installed, run `node campaign.cjs` against the local arcade on port 3000. Override the address with ARCADE_URL and the browser path with CHROMIUM. The test runs the 12 projects with an accelerated frame clock and GPU draws suppressed. It starts in an empty browser context and obtains materials through game actions. It does not measure performance.

## Mobile controls and Care Trail

Tap terrain to walk or drag from anywhere on the world to steer continuously. Release to stop. A second contact cancels travel and starts pinch zoom. Tap the zoom button to reset. In placement mode a drag lifts the preview above the finger. Use the four arrow buttons to adjust by one tile, then tap Place here. Only confirmation spends materials.

Open the gold star counter to practice pulse estimation, nutrition and circulation. These activities are also available at the clinic, at the market and through Pip. First clears earn a star and five coins. Finishing a station adds a pinwheel. Replay is for practice. The teaching strips are stylized examples for arithmetic practice.

Use the campaign test prerequisites for `node touchtest.cjs` and `node trail-test.cjs`. The controls test dispatches touch events to Chromium and checks portrait and landscape sizing. The trail test completes all nine stages and checks saved progress. Set SHOTS=1 to capture screenshots in an existing output/ directory.

## Tutorial and settings

Tap the gear, then Play tutorial. The Journal and first-visit invitation also start the same guided practice. The hosted arcade supports a direct link with `?tutorial=1`. Practice gets its own temporary town, and the save callback is disabled. Players can exit any time and return to their village. Sound and motion preferences persist on the device.

Run `node tutorial-test.cjs` with the same setup as the campaign test. It verifies a full lesson, settings persistence, saved beach progress, replay, the direct link, early exit and return to a cabin.
