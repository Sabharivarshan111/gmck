# Orbit 3D arcade

Vessel Dive and Plasma Guard use one Godot 4.7.2 project. Use matching Web export templates. The single-thread WebGL 2 build renders at 420 × 820. From this folder, replace WEBROOT with the hosted arcade directory.

```sh
mkdir -p WEBROOT/3d
godot --headless --path . --import
godot --headless --path . --script res://patrol.gd
godot --headless --path . --script res://crossings.gd
godot --headless --path . --export-release Web WEBROOT/3d/index.html
cp *.webp OFL.txt Godot-LICENSE.txt WEBROOT/3d/
```

Serve the arcade HTML over HTTP(S) with .wasm served as application/wasm. The top-level launcher loads 3d/index.html?dive or ?guard and adds &boss for longer, faster missions. On victory the parent receives orbit3dWin from its own frame and runs chapter recall. The parent stores progress. The inline native WebView and offline HTML lack the hosted assets and use the six local games.

The GLB models are included. To regenerate them from source run Blender 4.3 with `blender -b --python craft.py`. The smoke test steers to projected ring centres and intercepts incoming targets in both standard and boss modes. It does not measure GPU performance or touch latency.
