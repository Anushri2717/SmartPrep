# face-api.js Model Weights

This folder must contain the face-api.js model weight files used by `useEmotionDetection.js`:

- tiny_face_detector_model-weights_manifest.json
- tiny_face_detector_model-shard1
- face_expression_model-weights_manifest.json
- face_expression_model-shard1
- face_landmark_68_model-weights_manifest.json
- face_landmark_68_model-shard1

## How to get these files

Download them from the official face-api.js weights repository and place them directly
in this `public/models/` folder (no subfolders):

https://github.com/justadudewhohacks/face-api.js/tree/master/weights

Example (run from `frontend/public/models`):

```bash
BASE=https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights

curl -O $BASE/tiny_face_detector_model-weights_manifest.json
curl -O $BASE/tiny_face_detector_model-shard1
curl -O $BASE/face_expression_model-weights_manifest.json
curl -O $BASE/face_expression_model-shard1
curl -O $BASE/face_landmark_68_model-weights_manifest.json
curl -O $BASE/face_landmark_68_model-shard1
```

Without these files, `useEmotionDetection.js` will fail to load models and
`modelReady` will remain `false`, which keeps the webcam panel on its
"Loading AI models" overlay indefinitely.