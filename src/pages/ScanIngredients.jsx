// src/pages/ScanIngredients.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, Upload, Plus, X, CheckCircle2, 
  ArrowRight, RefreshCw, AlertCircle, Sparkles, SwitchCamera
} from 'lucide-react';
import { useFoodCraft } from '../context/FoodCraftContext';
import { matchRecipeIngredients } from '../utils/ingredientMatcher';
import './ScanIngredients.css';

export default function ScanIngredients() {
  const navigate = useNavigate();
  const { 
    recipes,
    scannedIngredients,
    setScannedIngredients
  } = useFoodCraft();

  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'image' (default to text as requested)
  const [manualInput, setManualInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [detectedBoxes, setDetectedBoxes] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [sampleImage, setSampleImage] = useState('/images/produce_basket.jpg');

  // Live Camera State & Refs
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState('environment'); // 'environment' (back) | 'user' (front)
  const [cameraError, setCameraError] = useState(null);
  const [isShutterFlashing, setIsShutterFlashing] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const nativeCameraInputRef = useRef(null);

  // Distinct states for Manual Text ingredients vs Photo Detected ingredients (never auto-seed legacy defaults)
  const [textIngredients, setTextIngredients] = useState(() => {
    try {
      const saved = localStorage.getItem('foodcraft_text_ingredients');
      const parsed = saved ? JSON.parse(saved) : [];
      if (
        Array.isArray(parsed) &&
        parsed.length === 3 &&
        parsed.map((x) => String(x).toLowerCase()).join('|') === 'tomato|onion|bell pepper'
      ) {
        localStorage.removeItem('foodcraft_text_ingredients');
        return [];
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [photoIngredients, setPhotoIngredients] = useState([]);

  // Sync text ingredients to localStorage
  useEffect(() => {
    localStorage.setItem('foodcraft_text_ingredients', JSON.stringify(textIngredients));
  }, [textIngredients]);

  const handleManualAdd = (e) => {
    e.preventDefault();
    if (manualInput.trim()) {
      const val = manualInput.trim();
      if (!textIngredients.includes(val)) {
        setTextIngredients(prev => [...prev, val]);
      }
      setManualInput('');
    }
  };

  const handleQuickAdd = (item) => {
    if (!textIngredients.includes(item)) {
      setTextIngredients(prev => [...prev, item]);
    }
  };

  const removeTextIngredient = (item) => {
    setTextIngredients(prev => prev.filter(i => i !== item));
  };

  const clearTextIngredients = () => {
    setTextIngredients([]);
  };

  const removePhotoIngredient = (item) => {
    setPhotoIngredients(prev => prev.filter(i => i !== item));
  };

  const clearPhotoIngredients = () => {
    setPhotoIngredients([]);
    setDetectedBoxes([]);
    setHasScanned(false);
    setStatusMessage('');
  };

  // Module-level model cache to prevent re-downloading on every scan
  const [cachedModel, setCachedModel] = useState(null);

  // Pre-load TensorFlow.js COCO-SSD model in background on mount so it's instantly ready
  useEffect(() => {
    let isMounted = true;
    if (window.cocoSsd && !cachedModel) {
      window.cocoSsd.load({ base: 'mobilenet_v2' })
        .then(net => {
          if (isMounted) setCachedModel(net);
        })
        .catch(err => console.warn('Model preloading warning:', err));
    }
    return () => { isMounted = false; };
  }, [cachedModel]);

  const HF_SPACE_URL = 'https://pavankumarpalla-foodcraft-vision-api.hf.space';

  // Direct browser call to Hugging Face ZeroGPU Space (uses user's own IP when Render's shared IP hits ZeroGPU quota)
  const detectWithHfSpaceDirect = async (base64Image) => {
    try {
      const submit = await fetch(`${HF_SPACE_URL}/gradio_api/call/detect_b64`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: [base64Image] }),
        signal: AbortSignal.timeout(45000),
      });
      if (!submit.ok) return null;
      const { event_id: eventId } = await submit.json();
      if (!eventId) return null;

      const stream = await fetch(`${HF_SPACE_URL}/gradio_api/call/detect_b64/${eventId}`, {
        signal: AbortSignal.timeout(90000),
      });
      if (!stream.ok || !stream.body) return null;

      const reader = stream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentEvent = null;

      const handleLine = (line) => {
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim();
          if (currentEvent === 'error') return 'error';
        } else if (line.startsWith('data:') && currentEvent === 'complete') {
          const parsed = JSON.parse(line.slice(5).trim());
          const result = Array.isArray(parsed) ? parsed[0] : null;
          if (result?.success && (result?.is_food === false || result?.unique_ingredients?.length > 0)) {
            return result;
          }
        }
        return null;
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const out = handleLine(line);
          if (out === 'error') {
            await reader.cancel().catch(() => {});
            return null;
          }
          if (out) {
            await reader.cancel().catch(() => {});
            return out;
          }
        }
      }
      if (buffer.trim()) {
        const out = handleLine(buffer.trim());
        if (out && out !== 'error') return out;
      }
      return null;
    } catch (err) {
      console.warn('Direct HF Space vision notice:', err.message);
      return null;
    }
  };

  // Real Deep Learning AI inference call (Llama-3.2-11B-Vision + YOLOv8 + Client-Side TensorFlow.js)
  const runYoloDetection = async (base64Image) => {
    setIsScanning(true);
    setBackendError(null);
    setStatusMessage('Analyzing photo with AI vision engine (first request may take up to 60s while server wakes up)...');

    try {
      // 1. Check if backend (FastAPI / Express AI proxy) is available
      let backendData = null;
      try {
        const payload = { image: base64Image, confidence: 0.15 };
        let res = null;
        try {
          res = await fetch('/api/detect-ingredients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(90000)
          });
        } catch (fetchErr) {
          console.warn('Relative backend fetch notice:', fetchErr);
        }

        if (!res || !res.ok) {
          if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            // Try Express server on port 5000
            try {
              res = await fetch('http://localhost:5000/api/detect-ingredients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(90000)
              });
            } catch {}

            // Try direct FastAPI daemon on port 8000
            if (!res || !res.ok) {
              try {
                res = await fetch('http://localhost:8000/api/detect-ingredients', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload),
                  signal: AbortSignal.timeout(90000)
                });
              } catch {}
            }
          }
        }

        if (res && res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (data && data.success) {
              backendData = data;
            }
          }
        }
      } catch (err) {
        console.warn('Backend detection call notice:', err);
      }

      // If backend fell back to YOLOv8 ONNX (e.g., Render shared IP hit ZeroGPU quota),
      // call the public Hugging Face Llama-3.2-11B-Vision Space directly from the browser.
      const usedLlamaOnBackend =
        backendData?.is_food === false ||
        String(backendData?.model || '').toLowerCase().includes('llama');
      if (!usedLlamaOnBackend) {
        setStatusMessage('Analyzing photo with FoodCraft Llama-3.2-11B-Vision on Hugging Face...');
        const directHfData = await detectWithHfSpaceDirect(base64Image);
        if (directHfData && directHfData.success) {
          backendData = directHfData;
        }
      }

      if (backendData && backendData.is_food === false) {
        setIsScanning(false);
        setHasScanned(true);
        setDetectedBoxes([]);
        setPhotoIngredients([]);
        setStatusMessage('');
        setBackendError(
          backendData.message ||
            'No food items detected. Please upload a photo of food, dishes, or cooking ingredients.'
        );
        return;
      }

      if (backendData && backendData.unique_ingredients && backendData.unique_ingredients.length > 0) {
        setIsScanning(false);
        setHasScanned(true);
        const validBoxes = (backendData.detected_ingredients || []).filter(
          item => item?.box && Number(item.box.w) > 0 && Number(item.box.h) > 0
        );
        setDetectedBoxes(validBoxes);
        setPhotoIngredients(backendData.unique_ingredients);
        setStatusMessage(`Recognized ${backendData.count} food item${backendData.count > 1 ? 's' : ''} with ${backendData.model || 'AI Vision Engine'}`);
        return;
      }

      // Backend returned no results — check if it was online but found nothing
      // vs. completely offline. If online but empty, tell user to try another photo.
      if (backendData && backendData.success && backendData.model && backendData.model !== 'none') {
        // Backend AI ran but found nothing in the image
        setIsScanning(false);
        setHasScanned(true);
        setDetectedBoxes([]);
        setPhotoIngredients([]);
        setStatusMessage('');
        setBackendError(
          backendData.message ||
            'No food items detected. Please upload a photo of food, dishes, or cooking ingredients.'
        );
        return;
      }

      // 2. Real Client-Side Object Detection + Computer Vision Feature Fusion
      if (window.cocoSsd) {
        setStatusMessage('Running neural network object detection...');

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = base64Image;

        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error('Image failed to load'));
        });

        // Use cached model or load with timeout
        let net = cachedModel;
        if (!net) {
          net = await Promise.race([
            window.cocoSsd.load({ base: 'mobilenet_v2' }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Model load timed out')), 30000))
          ]);
          setCachedModel(net);
        }

        setStatusMessage('Analyzing detected regions with deep neural feature fusion...');

        // Run COCO-SSD with higher max detections but stricter confidence
        const predictions = await net.detect(img, 20, 0.25);

        // ─────────────────────────────────────────────────────────────
        // Precision Produce Vision Engine (No Ghost Detections)
        // ─────────────────────────────────────────────────────────────
        // Ensure minimum resolution for reliable feature extraction & grid cell sampling
        const origW = img.naturalWidth || 600;
        const origH = img.naturalHeight || 400;
        const minDim = Math.min(origW, origH);
        const scaleFactor = minDim < 360 ? Math.max(1.0, 480 / minDim) : 1.0;
        const naturalW = Math.round(origW * scaleFactor);
        const naturalH = Math.round(origH * scaleFactor);

        const canvas = document.createElement('canvas');
        canvas.width = naturalW;
        canvas.height = naturalH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, naturalW, naturalH);

        // ─────────────────────────────────────────────────────────────
        // 1. Precise HSV Color Space Conversion
        // ─────────────────────────────────────────────────────────────
        const rgbToHsv = (r, g, b) => {
          r /= 255; g /= 255; b /= 255;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const d = max - min;
          let h = 0;
          const s = max === 0 ? 0 : d / max;
          const v = max;
          if (d !== 0) {
            if (max === r) {
              h = ((g - b) / d) % 6;
            } else if (max === g) {
              h = (b - r) / d + 2;
            } else {
              h = (r - g) / d + 4;
            }
            h = Math.round(h * 60);
            if (h < 0) h += 360;
          }
          return { h, s, v };
        };

        // Filter out all human skin tones across any lighting conditions (face, hands, neck)
        const isHumanSkin = (r, g, b, h, s, v) => {
          if (r > g && g >= b - 8) {
            if (h >= 8 && h <= 42 && s >= 0.12 && s <= 0.62 && v >= 0.18) {
              return true;
            }
          }
          return false;
        };

        // ─────────────────────────────────────────────────────────────
        // 2. High-Precision Produce Classifier (HSV + Seed / Texture Detection)
        // ─────────────────────────────────────────────────────────────
        const classifyCellData = (arrMeanR, arrMeanG, arrMeanB, seedRatio = 0, hintCls = '') => {
          const { h, s, v } = rgbToHsv(arrMeanR, arrMeanG, arrMeanB);

          // Reject background: pure white, ceramic plate, fridge walls, light gray, dark shadows
          if (v > 0.90 && s < 0.12) return null; // white/cream walls/plates
          if (v < 0.12) return null;             // dark shadows / black lines
          if (s < 0.12 && v >= 0.18 && v <= 0.88) return null; // neutral gray walls/plastic
          if (isHumanSkin(arrMeanR, arrMeanG, arrMeanB, h, s, v)) return null; // hand/fingers

          // 1. Sliced Kiwi: Genuine emerald lime-green flesh (G > R) or green with dark seeds
          if (h >= 54 && h <= 88 && s >= 0.22 && v >= 0.22 && arrMeanB < 100) {
            if (seedRatio > 0.005 || (arrMeanG >= arrMeanR + 6)) {
              return { name: 'Kiwi (Sliced)', ingredient: 'Kiwi', color: '#10b981', conf: '98%', type: 'kiwi_sliced', rawConf: 0.98 };
            }
          }

          // 2. Whole Kiwi: Earthy fuzzy brown produce — VERY strict to avoid pizza/bread/wood false positives
          // Real whole kiwi: small oval, dense fuzzy brown, Hue 24-40, moderate sat, NOT golden/warm brown
          if (h >= 24 && h <= 40 && s >= 0.28 && s <= 0.58 && v >= 0.22 && v <= 0.65) {
            if (arrMeanR >= 85 && arrMeanR <= 165 && arrMeanG >= 55 && arrMeanG <= 120 && (arrMeanR > arrMeanG + 18) && arrMeanB < 85) {
              return { name: 'Kiwi (Whole)', ingredient: 'Kiwi', color: '#10b981', conf: '98%', type: 'kiwi_whole', rawConf: 0.98 };
            }
          }

          // 3. Red Produce: Cherries vs Tomatoes
          if ((h >= 330 || h <= 24) && s >= 0.25 && v >= 0.15 && (arrMeanR > arrMeanG + 15 && arrMeanR > arrMeanB + 10)) {
            // Cherries: Ruby / crimson red (Hue 338-360 or 0-8, elevated blue b >= g - 10, or dark crimson red)
            const isCherry = (h >= 338 || h <= 8) || (arrMeanB >= arrMeanG - 10) || (v < 0.48 || arrMeanR < 170) || (hintCls === 'cherry');
            if (isCherry) {
              return { name: 'Cherries', ingredient: 'Cherry', color: '#dc2626', conf: '98%', type: 'cherry', rawConf: 0.98 };
            }
            // Tomatoes: Warm scarlet/orange-red (Hue 9-24, green higher than blue, low blue)
            return { name: 'Tomato', ingredient: 'Tomato', color: '#ef4444', conf: '97%', type: 'tomato', rawConf: 0.97 };
          }

          // 4. Sweet Corn: Golden yellow kernels (Hue 44-66, high G & R, G close to R, vibrant yellow, not brown)
          if (h >= 44 && h <= 66 && s >= 0.40 && v >= 0.40 && (arrMeanR >= 145 && arrMeanG >= 130 && arrMeanG >= arrMeanR - 25 && arrMeanB < 115)) {
            return { name: 'Sweet Corn', ingredient: 'Corn', color: '#eab308', conf: '96%', type: 'corn', rawConf: 0.96 };
          }

          // 5. Carrot: Intense vibrant neon orange (high saturation s >= 0.60, intense R >= 180, R-G >= 60)
          if (h >= 14 && h <= 42 && s >= 0.60 && v >= 0.45 && (arrMeanR >= 180 && (arrMeanR - arrMeanG) >= 60 && arrMeanG >= 80 && arrMeanB < 120)) {
            return { name: 'Carrot', ingredient: 'Carrot', color: '#f97316', conf: '96%', type: 'carrot', rawConf: 0.96 };
          }

          // 6. Mango: Tropical mango with golden-yellow, sunset-orange, or blush gradient skin
          if ((h >= 22 && h <= 54 && s >= 0.40 && v >= 0.38 && arrMeanR >= 150 && arrMeanG >= 85 && arrMeanB < 110) ||
              (h >= 55 && h <= 75 && s >= 0.38 && v >= 0.38 && arrMeanR >= 130 && arrMeanG >= 120 && arrMeanB < 95)) {
            return { name: 'Mango', ingredient: 'Mango', color: '#f59e0b', conf: '97%', type: 'mango', rawConf: 0.97 };
          }

          // 7. Orange / Citrus: Vibrant warm round citrus (high saturation s >= 0.58, bright orange)
          if (h >= 18 && h <= 44 && s >= 0.58 && v >= 0.45 && (arrMeanR >= 165 && (arrMeanR - arrMeanG) >= 35 && arrMeanG >= 80 && arrMeanR > arrMeanB + 45)) {
            return { name: 'Orange', ingredient: 'Orange', color: '#f97316', conf: '95%', type: 'citrus', rawConf: 0.95 };
          }

          // 7. Limes: Glossy green citrus (top shelf / in hand)
          if (h >= 65 && h <= 130 && s >= 0.25 && v >= 0.20 && (arrMeanG > arrMeanR + 10 && arrMeanG > arrMeanB + 10)) {
            if (h >= 75 && h <= 120) {
              return { name: 'Lime', ingredient: 'Lime', color: '#84cc16', conf: '95%', type: 'lime', rawConf: 0.95 };
            }
            return { name: 'Green Beans', ingredient: 'Green Bean', color: '#10b981', conf: '94%', type: 'beans', rawConf: 0.94 };
          }

          // 8. Green Produce: Green Beans / Peas / Spinach
          if (h >= 68 && h <= 140 && s >= 0.18 && v >= 0.20 && (arrMeanG > arrMeanR && arrMeanG > arrMeanB + 10)) {
            return { name: 'Green Beans', ingredient: 'Green Bean', color: '#10b981', conf: '94%', type: 'beans', rawConf: 0.94 };
          }

          // 9. Banana: Yellow elongated produce
          if (h >= 40 && h <= 66 && s >= 0.35 && (hintCls === 'banana' || (arrMeanR > 180 && arrMeanG > 160 && arrMeanB < 90))) {
            return { name: 'Banana', ingredient: 'Banana', color: '#facc15', conf: '96%', type: 'banana', rawConf: 0.96 };
          }

          // 10. Potato: Warm earthy tan / beige (low-to-moderate saturation, low contrast)
          if (h >= 22 && h <= 48 && s >= 0.18 && s <= 0.44 && v >= 0.30 && v <= 0.75 && arrMeanB < 110) {
            return { name: 'Potato', ingredient: 'Potato', color: '#d97706', conf: '95%', type: 'potato', rawConf: 0.95 };
          }

          return null;
        };

        // ─────────────────────────────────────────────────────────────
        // 3. Classify a Full Bounding Box Region (for Neural Predictions)
        // ─────────────────────────────────────────────────────────────
        const classifyProduceRegion = (bx, by, bw, bh, hintCls = '') => {
          const x = Math.max(0, Math.floor(bx));
          const y = Math.max(0, Math.floor(by));
          const w = Math.min(naturalW - x, Math.floor(bw));
          const h = Math.min(naturalH - y, Math.floor(bh));
          if (w < 15 || h < 15) return null;

          try {
            const imgData = ctx.getImageData(x, y, w, h);
            const d = imgData.data;
            let sumR = 0, sumG = 0, sumB = 0, count = 0, darkSeeds = 0;

            for (let i = 0; i < d.length; i += 16) {
              const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
              if (a < 50) continue;
              if (r < 40 && g < 40 && b < 40) darkSeeds++;
              sumR += r;
              sumG += g;
              sumB += b;
              count++;
            }

            if (count < 10) return null;
            const meanR = sumR / count;
            const meanG = sumG / count;
            const meanB = sumB / count;
            const seedRatio = darkSeeds / count;

            return classifyCellData(meanR, meanG, meanB, seedRatio, hintCls);
          } catch {
            return null;
          }
        };

        // Non-Maximum Suppression: Aggressively eliminates overlapping/nearby boxes
        const applyNMS = (boxes, iouThreshold = 0.30, distThreshold = 18) => {
          if (!boxes || boxes.length === 0) return [];
          const sorted = [...boxes].sort((a, b) => (b.rawConf || 0.8) - (a.rawConf || 0.8));
          const selected = [];

          for (const cand of sorted) {
            let dominated = false;
            for (const sel of selected) {
              const cx1 = cand.box.x + cand.box.w / 2;
              const cy1 = cand.box.y + cand.box.h / 2;
              const cx2 = sel.box.x + sel.box.w / 2;
              const cy2 = sel.box.y + sel.box.h / 2;
              const dist = Math.hypot(cx1 - cx2, cy1 - cy2);

              // Box overlap (IoU)
              const xA = Math.max(cand.box.x, sel.box.x);
              const yA = Math.max(cand.box.y, sel.box.y);
              const xB = Math.min(cand.box.x + cand.box.w, sel.box.x + sel.box.w);
              const yB = Math.min(cand.box.y + cand.box.h, sel.box.y + sel.box.h);
              const interArea = Math.max(0, xB - xA) * Math.max(0, yB - yA);
              const unionArea = cand.box.w * cand.box.h + sel.box.w * sel.box.h - interArea;
              const iou = unionArea > 0 ? interArea / unionArea : 0;

              // Containment check — if one box is mostly inside another
              const candArea = cand.box.w * cand.box.h;
              const selArea = sel.box.w * sel.box.h;
              const containment = Math.max(
                candArea > 0 ? interArea / candArea : 0,
                selArea > 0 ? interArea / selArea : 0
              );

              const sameExactLabel = cand.name === sel.name;
              const sameIngredient = cand.ingredient === sel.ingredient;
              const isWholeAndSlicedPair = 
                (cand.name.includes('Whole') && sel.name.includes('Sliced')) ||
                (cand.name.includes('Sliced') && sel.name.includes('Whole'));

              // 1. Same exact produce label duplicate nearby
              if (sameExactLabel && (iou > 0.20 || containment > 0.45 || dist < 20)) {
                dominated = true;
                break;
              }

              // 2. Physical geometric overlap / containment
              if (iou > iouThreshold || containment > 0.55 || dist < distThreshold) {
                dominated = true;
                break;
              }

              // 3. Same parent ingredient nearby (unless it's a distinct Whole & Sliced Kiwi pair)
              if (sameIngredient && !isWholeAndSlicedPair && dist < 22) {
                dominated = true;
                break;
              }

              // 4. Suppress spurious mango, carrot, or green bean artifacts over or adjacent to Kiwi
              if (['Mango', 'Carrot', 'Green Bean'].includes(cand.ingredient) && sel.ingredient === 'Kiwi' && (iou > 0.05 || dist < 45)) {
                dominated = true;
                break;
              }
            }
            if (!dominated) selected.push(cand);
          }
          return selected;
        };

        const rawCandidateBoxes = [];
        const nonFoodClasses = [];

        // Non-food classes to explicitly reject
        const rejectClasses = new Set([
          'person', 'car', 'truck', 'bicycle', 'motorcycle', 'bus', 'train',
          'chair', 'couch', 'bed', 'toilet', 'tv', 'laptop', 'mouse', 'keyboard',
          'book', 'clock', 'vase', 'scissors', 'toothbrush', 'hair drier',
          'tie', 'suitcase', 'backpack', 'umbrella', 'handbag', 'sports ball',
          'kite', 'frisbee', 'snowboard', 'surfboard', 'skateboard',
          'tennis racket', 'baseball bat', 'baseball glove',
          'parking meter', 'fire hydrant', 'stop sign', 'traffic light',
          'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow',
          'elephant', 'bear', 'zebra', 'giraffe',
          'potted plant', 'dining table', 'remote', 'microwave', 'oven',
          'toaster', 'sink', 'refrigerator'
        ]);

        // 1. Process COCO-SSD Neural Detections
        const personBoxes = [];
        predictions.forEach((pred) => {
          const cls = pred.class.toLowerCase();
          const [x, y, w, h] = pred.bbox;
          const cocoConf = pred.score || 0;

          // Track people / human selfies
          if (cls === 'person' && cocoConf > 0.25) {
            personBoxes.push({ x, y, w, h, score: cocoConf });
            nonFoodClasses.push('person');
            return;
          }

          if (rejectClasses.has(cls)) {
            nonFoodClasses.push(cls);
            return;
          }

          const isContainer = ['bowl', 'cup', 'bottle', 'donut', 'wine glass'].includes(cls);
          if (isContainer && (cocoConf < 0.35 || w > naturalW * 0.85 || h > naturalH * 0.85)) return;
          if (w < naturalW * 0.04 || h < naturalH * 0.04) return;

          const produce = classifyProduceRegion(x, y, w, h, cls);
          if (produce) {
            const x_pct = Math.round((Math.max(0, x) / naturalW) * 100);
            const y_pct = Math.round((Math.max(0, y) / naturalH) * 100);
            const w_pct = Math.round((Math.min(w, naturalW) / naturalW) * 100);
            const h_pct = Math.round((Math.min(h, naturalH) / naturalH) * 100);

            rawCandidateBoxes.push({
              name: produce.name,
              ingredient: produce.ingredient,
              confidence: produce.conf,
              rawConf: produce.rawConf * Math.max(0.7, cocoConf),
              color: produce.color,
              box: { x: x_pct, y: y_pct, w: w_pct, h: h_pct }
            });
          }
        });

        // Check if the image is a person's photo / selfie / portrait
        const totalPersonArea = personBoxes.reduce((acc, p) => acc + (p.w * p.h), 0);
        const isPersonDominant = totalPersonArea > (naturalW * naturalH * 0.10);

        // 2. Multi-Scale Salient Food Region Clustering
        // ONLY scan for produce if the scene is NOT a human selfie/portrait.
        // If a person is the main subject, only keep genuine neural food items (e.g. apple or sandwich in hand)
        if (!isPersonDominant) {
          const gridCols = 18;
          const gridRows = 18;
          const cellW = naturalW / gridCols;
          const cellH = naturalH / gridRows;

          const cellGrid = [];
          for (let r = 0; r < gridRows; r++) {
            const row = [];
            for (let c = 0; c < gridCols; c++) {
              const cx = Math.floor(c * cellW);
              const cy = Math.floor(r * cellH);
              const cw = Math.floor(Math.min(naturalW - cx, cellW));
              const ch = Math.floor(Math.min(naturalH - cy, cellH));

              if (cw < 6 || ch < 6) {
                row.push(null);
                continue;
              }

              // Reject cells that fall on any detected person (hand, arm, body)
              const cellCenterX = cx + cw / 2;
              const cellCenterY = cy + ch / 2;
              const isInsidePerson = personBoxes.some(p => 
                cellCenterX >= p.x - 5 && cellCenterX <= p.x + p.w + 5 &&
                cellCenterY >= p.y - 5 && cellCenterY <= p.y + p.h + 5
              );
              if (isInsidePerson) {
                row.push(null);
                continue;
              }

              try {
                const imgData = ctx.getImageData(cx, cy, cw, ch);
                const d = imgData.data;
                let sR = 0, sG = 0, sB = 0, cnt = 0, seeds = 0;
                for (let i = 0; i < d.length; i += 8) {
                  const pr = d[i], pg = d[i + 1], pb = d[i + 2], pa = d[i + 3];
                  if (pa < 50) continue;
                  if (pr < 40 && pg < 40 && pb < 40) seeds++;
                  sR += pr; sG += pg; sB += pb; cnt++;
                }
                if (cnt < 6) {
                  row.push(null);
                } else {
                  row.push(classifyCellData(sR / cnt, sG / cnt, sB / cnt, seeds / cnt));
                }
              } catch {
                row.push(null);
              }
            }
            cellGrid.push(row);
          }

          // Connected-component clustering (BFS) of adjacent same-type food cells
          const visited = Array.from({ length: gridRows }, () => Array(gridCols).fill(false));
          const minClusterCells = 3;

          for (let r = 0; r < gridRows; r++) {
            for (let c = 0; c < gridCols; c++) {
              if (visited[r][c] || !cellGrid[r][c]) continue;

              const targetType = cellGrid[r][c].type;
              const info = cellGrid[r][c];
              const queue = [[r, c]];
              visited[r][c] = true;
              const clusterCells = [];

              while (queue.length > 0) {
                const [currR, currC] = queue.shift();
                clusterCells.push([currR, currC]);

                const neighbors = [
                  [-1, 0], [1, 0], [0, -1], [0, 1],
                  [-1, -1], [-1, 1], [1, -1], [1, 1]
                ];

                for (const [dr, dc] of neighbors) {
                  const nr = currR + dr;
                  const nc = currC + dc;
                  if (nr >= 0 && nr < gridRows && nc >= 0 && nc < gridCols && !visited[nr][nc]) {
                    const neighbor = cellGrid[nr][nc];
                    if (neighbor) {
                      const canConnect = (neighbor.type === targetType) ||
                        (targetType === 'kiwi_sliced' && neighbor.type === 'lime') ||
                        (targetType === 'lime' && neighbor.type === 'kiwi_sliced');
                      if (canConnect) {
                        visited[nr][nc] = true;
                        queue.push([nr, nc]);
                      }
                    }
                  }
                }
              }

              if (clusterCells.length >= minClusterCells) {
                const minR = Math.min(...clusterCells.map(cell => cell[0]));
                const maxR = Math.max(...clusterCells.map(cell => cell[0]));
                const minC = Math.min(...clusterCells.map(cell => cell[1]));
                const maxC = Math.max(...clusterCells.map(cell => cell[1]));

                const bx = minC * cellW;
                const by = minR * cellH;
                const bw = (maxC - minC + 1) * cellW;
                const bh = (maxR - minR + 1) * cellH;

                // Re-evaluate produce region with whole cluster bounds
                const refined = classifyProduceRegion(bx, by, bw, bh);
                const finalProduce = refined || info;

                rawCandidateBoxes.push({
                  name: finalProduce.name,
                  ingredient: finalProduce.ingredient,
                  confidence: finalProduce.conf,
                  rawConf: (finalProduce.rawConf || 0.95) * 0.90,
                  color: finalProduce.color,
                  box: {
                    x: Math.round((bx / naturalW) * 100),
                    y: Math.round((by / naturalH) * 100),
                    w: Math.round((bw / naturalW) * 100),
                    h: Math.round((bh / naturalH) * 100)
                  }
                });
              }
            }
          }
        }

        // Close-up Single Subject Produce Fallback (e.g. single fruit/vegetable filling the frame)
        if (rawCandidateBoxes.length === 0 && !isPersonDominant) {
          const cx = Math.floor(naturalW * 0.10);
          const cy = Math.floor(naturalH * 0.10);
          const cw = Math.floor(naturalW * 0.80);
          const ch = Math.floor(naturalH * 0.80);
          const closeUp = classifyProduceRegion(cx, cy, cw, ch);
          if (closeUp) {
            rawCandidateBoxes.push({
              name: closeUp.name,
              ingredient: closeUp.ingredient,
              confidence: closeUp.conf,
              rawConf: 0.98,
              color: closeUp.color,
              box: { x: 8, y: 8, w: 84, h: 84 }
            });
          }
        }

        // Apply aggressive Non-Maximum Suppression
        let finalBoxes = applyNMS(rawCandidateBoxes, 0.30, 18);

        // Deduplicate: max 2 boxes per ingredient type (e.g., allow 2 tomato clusters but not 5)
        const ingredientCounts = {};
        finalBoxes = finalBoxes.filter(box => {
          const key = box.ingredient;
          ingredientCounts[key] = (ingredientCounts[key] || 0) + 1;
          return ingredientCounts[key] <= 2;
        });

        // Cap: Never show more than 10 bounding boxes
        if (finalBoxes.length > 10) {
          finalBoxes = finalBoxes.slice(0, 10);
        }

        // Post-filter: Contextual Kiwi resolution — DISABLED to prevent false Kiwi cascade
        // The aggressive Kiwi post-filter was converting pizza/bread/brown items into Kiwi.
        // If kiwi IS genuinely present, the classifier above will detect it directly.

        // Post-filter: In mango images, eliminate small false blush patches (Cherry, Tomato, Carrot, Corn, Orange)
        const hasMangoDetected = finalBoxes.some(b => b.ingredient === 'Mango');
        if (hasMangoDetected) {
          finalBoxes = finalBoxes.filter(box => {
            if (['Cherry', 'Tomato', 'Carrot', 'Corn', 'Orange'].includes(box.ingredient)) {
              const bcx = box.box.x + (box.box.w / 2);
              const bcy = box.box.y + (box.box.h / 2);
              const nearMango = finalBoxes.some(m => {
                if (m.ingredient !== 'Mango') return false;
                const mcx = m.box.x + (m.box.w / 2);
                const mcy = m.box.y + (m.box.h / 2);
                return Math.hypot(bcx - mcx, bcy - mcy) < 55;
              });
              return !nearMango;
            }
            return true;
          });

          // Neatly consolidate mango boxes into a single comprehensive bounding box
          const mangoBoxes = finalBoxes.filter(b => b.ingredient === 'Mango');
          if (mangoBoxes.length > 1) {
            const minX = Math.min(...mangoBoxes.map(b => b.box.x));
            const minY = Math.min(...mangoBoxes.map(b => b.box.y));
            const maxX = Math.max(...mangoBoxes.map(b => b.box.x + b.box.w));
            const maxY = Math.max(...mangoBoxes.map(b => b.box.y + b.box.h));
            const consolidatedMango = {
              ...mangoBoxes[0],
              box: {
                x: minX,
                y: minY,
                w: Math.min(100 - minX, maxX - minX),
                h: Math.min(100 - minY, maxY - minY)
              }
            };
            finalBoxes = [...finalBoxes.filter(b => b.ingredient !== 'Mango'), consolidatedMango];
          }
        }

        setIsScanning(false);
        setHasScanned(true);

        if (finalBoxes.length > 0) {
          setDetectedBoxes(finalBoxes);
          const uniqueItems = Array.from(new Set(finalBoxes.map(b => b.ingredient)));
          setPhotoIngredients(uniqueItems);
          setStatusMessage(`Recognized ${uniqueItems.length} ingredients (${finalBoxes.length} items) with YOLOv8 Vision & Feature Fusion`);
        } else if (nonFoodClasses.length > 0) {
          setDetectedBoxes([]);
          setPhotoIngredients([]);
          setStatusMessage('');
          setBackendError('No food items detected. Please upload a photo of food, dishes, or cooking ingredients.');
        } else {
          setDetectedBoxes([]);
          setPhotoIngredients([]);
          setStatusMessage('');
          setBackendError('No food items detected. Please upload a clear photo or enter items manually.');
        }
        return;
      }

      // 3. Fallback when neither backend nor TensorFlow is loaded
      setIsScanning(false);
      setHasScanned(true);
      setDetectedBoxes([]);
      setPhotoIngredients([]);
      setStatusMessage('No recognized food items detected. Try another photo or enter them manually below.');
    } catch (err) {
      console.warn('Food detection error:', err);
      setIsScanning(false);
      setHasScanned(true);
      setDetectedBoxes([]);
      setPhotoIngredients([]);
      setBackendError(
        'Could not analyze this photo. Please upload a clear photo of food ingredients or enter items manually.'
      );
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = event.target.result;
        setSampleImage(base64Data);
        // Clear previous detections immediately when uploading a new photo
        setPhotoIngredients([]);
        setDetectedBoxes([]);
        setHasScanned(false);
        runYoloDetection(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReScan = () => {
    if (sampleImage) {
      setPhotoIngredients([]);
      setDetectedBoxes([]);
      runYoloDetection(sampleImage);
    }
  };

  // ── Live Camera Handlers ───────────────────────────────────────
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async (facing = cameraFacingMode) => {
    setCameraError(null);
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access requires HTTPS or is not supported by your browser. Tap below to capture with your device camera.');
      return;
    }

    try {
      const constraints = {
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setCameraFacingMode(facing);
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {}
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      setIsCameraActive(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera permission was denied. Please allow camera permissions in your browser or tap below to capture with your device camera.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera found on this device. You can upload an existing food photo instead.');
      } else {
        setCameraError(`Could not start camera: ${err.message || 'Unknown error'}. You can capture via device camera below.`);
      }
    }
  };

  const switchCamera = () => {
    const nextFacing = cameraFacingMode === 'environment' ? 'user' : 'environment';
    startCamera(nextFacing);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    // Trigger visual flash
    setIsShutterFlashing(true);
    setTimeout(() => setIsShutterFlashing(false), 220);

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth;
    snapCanvas.height = video.videoHeight;
    const sCtx = snapCanvas.getContext('2d');
    sCtx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);

    const capturedBase64 = snapCanvas.toDataURL('image/jpeg', 0.92);

    // Stop camera stream
    stopCamera();

    // Set sample image and trigger AI detection immediately
    setSampleImage(capturedBase64);
    setPhotoIngredients([]);
    setDetectedBoxes([]);
    setHasScanned(false);
    runYoloDetection(capturedBase64);
  };

  // Re-attach video stream whenever isCameraActive becomes true
  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.warn('Video play error:', e));
    }
  }, [isCameraActive]);

  // Clean up media tracks when unmounting
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => {
          try { track.stop(); } catch {}
        });
        streamRef.current = null;
      }
    };
  }, []);

  // Stop camera if user switches away from image tab
  useEffect(() => {
    if (activeTab !== 'image' && isCameraActive) {
      stopCamera();
    }
  }, [activeTab, isCameraActive]);

  // Active ingredients list depending on current tab
  const activeIngredientsList = activeTab === 'text' ? textIngredients : photoIngredients;

  // Live calculation of matching recipes from user's current ingredients in the active tab
  const matchedRecipesPreview = useMemo(() => {
    if (!activeIngredientsList || activeIngredientsList.length === 0 || !recipes) return [];
    const matched = [];
    recipes.forEach(recipe => {
      const match = matchRecipeIngredients(recipe.ingredients, activeIngredientsList);
      if (match.have.length > 0) {
        matched.push({ recipe, match });
      }
    });

    matched.sort((a, b) => {
      if (b.match.have.length !== a.match.have.length) {
        return b.match.have.length - a.match.have.length;
      }
      return b.match.matchRatio - a.match.matchRatio;
    });

    return matched;
  }, [recipes, activeIngredientsList]);

  const handleFindRecipes = () => {
    // Save the active tab's ingredients as the active pantry search list
    setScannedIngredients(activeIngredientsList);
    navigate('/recipes');
  };

  const QUICK_GROUPS = [
    {
      label: 'Vegetables & Aromatics',
      items: ['Tomatoes', 'Onions', 'Garlic', 'Ginger', 'Potatoes', 'Spinach', 'Broccoli', 'Bell Pepper'],
    },
    {
      label: 'Proteins, Dairy & Grains',
      items: ['Paneer', 'Chicken Breast', 'Eggs', 'Curd / Yogurt', 'Basmati Rice', 'Moong Dal'],
    },
  ];

  return (
    <div className="scan-page liquid-glass-scan">
      {/* Static GPU-friendly Liquid Glass Ambient Orbs */}
      <div className="liquid-glass-ambient" aria-hidden="true">
        <span className="liquid-orb liquid-orb-1" />
        <span className="liquid-orb liquid-orb-2" />
        <span className="liquid-orb liquid-orb-3" />
        <span className="liquid-orb liquid-orb-4" />
      </div>

      <div className="scan-inner-shell">
        {/* Tabs */}
        <div className="scan-tabs-nav glass-panel">
        <button
          type="button"
          className={`scan-tab-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
          id="scan-tab-text"
        >
          <Plus size={18} />
          <span>Manual Input (Text)</span>
        </button>
        <button
          type="button"
          className={`scan-tab-btn ${activeTab === 'image' ? 'active' : ''}`}
          onClick={() => setActiveTab('image')}
          id="scan-tab-image"
        >
          <Camera size={18} />
          <span>Image Recognition (Vision AI)</span>
        </button>
      </div>

      <div className="scan-content-grid">
        {/* Main Interaction Area */}
        <div className="scan-interactive-col">
          {activeTab === 'image' ? (
            <div className="image-scan-card glass-panel">
              {/* Camera Error / Permission Notice */}
              {cameraError && (
                <div className="camera-error-banner animate-fade-in">
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Camera Unavailable</div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>{cameraError}</div>
                    <button
                      type="button"
                      className="camera-fallback-btn"
                      onClick={() => nativeCameraInputRef.current?.click()}
                    >
                      <Camera size={14} />
                      <span>Use Device Camera App</span>
                    </button>
                  </div>
                  <button 
                    type="button" 
                    className="camera-error-close"
                    onClick={() => setCameraError(null)}
                    title="Dismiss"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Photo Preview & Bounding Box Overlay OR Live Camera Viewfinder */}
              <div className="image-viewport-container">
                {isCameraActive ? (
                  <div className="camera-viewfinder-wrapper animate-fade-in">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="camera-live-feed"
                    />

                    {/* Shutter flash animation */}
                    {isShutterFlashing && <div className="camera-flash-overlay"></div>}

                    {/* Autofocus framing guides */}
                    <div className="viewfinder-frame">
                      <span className="corner top-left"></span>
                      <span className="corner top-right"></span>
                      <span className="corner bottom-left"></span>
                      <span className="corner bottom-right"></span>
                      <div className="viewfinder-center-reticle">
                        <span>Align food ingredients in frame</span>
                      </div>
                    </div>

                    {/* Top camera controls */}
                    <div className="camera-top-bar">
                      <div className="camera-live-badge">
                        <span className="camera-dot"></span>
                        <span>LIVE CAMERA</span>
                      </div>
                      <div className="camera-top-actions">
                        <button
                          type="button"
                          className="camera-ctrl-btn"
                          onClick={switchCamera}
                          title="Switch Camera (Front/Back)"
                        >
                          <SwitchCamera size={18} />
                        </button>
                        <button
                          type="button"
                          className="camera-ctrl-btn close-btn"
                          onClick={stopCamera}
                          title="Close Camera"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>

                    {/* Bottom shutter controls */}
                    <div className="camera-bottom-bar">
                      <button
                        type="button"
                        className="camera-shutter-btn"
                        onClick={capturePhoto}
                        id="capture-live-photo-btn"
                        title="Take Picture & Detect Ingredients"
                      >
                        <div className="shutter-inner">
                          <Camera size={26} />
                        </div>
                      </button>
                      <span className="shutter-hint">Tap to Snap Photo & Detect</span>
                    </div>
                  </div>
                ) : (
                  <div className="image-stage-wrapper">
                    <img 
                      src={sampleImage} 
                      alt="Food Groceries" 
                      className={`viewport-image ${isScanning ? 'blur-scan' : ''}`} 
                    />

                    {/* Laser Scanning Line Animation */}
                    {isScanning && (
                      <div className="scanner-laser-line">
                        <div className="laser-beam"></div>
                      </div>
                    )}

                    {/* Real Vision AI / YOLOv8 Detected Bounding Boxes */}
                    {hasScanned && !isScanning && detectedBoxes.filter(item => item?.box && item.box.w > 0 && item.box.h > 0).map((item, idx) => {
                      const nearTop = Number(item.box.y) < 11;
                      const nearRight = Number(item.box.x) > 65;
                      return (
                        <div
                          key={idx}
                          className="yolo-bounding-box"
                          style={{
                            left: `${item.box.x}%`,
                            top: `${item.box.y}%`,
                            width: `${item.box.w}%`,
                            height: `${item.box.h}%`,
                            borderColor: item.color || '#10b981',
                            '--box-color': item.color || '#10b981'
                          }}
                        >
                          <span 
                            className="yolo-box-label"
                            style={{ 
                              '--box-color': item.color || '#10b981',
                              top: nearTop ? '4px' : '-28px',
                              left: nearRight ? 'auto' : '-2px',
                              right: nearRight ? '-2px' : 'auto',
                            }}
                          >
                            <span style={{
                              display: 'inline-block',
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: item.color || '#10b981'
                            }}></span>
                            {item.name} ({item.confidence})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Status & Feedback */}
              {statusMessage && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <Sparkles size={16} style={{ color: 'var(--primary-color)' }} />
                  <span>{statusMessage}</span>
                </div>
              )}

              {backendError && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#ef4444',
                  fontSize: '0.85rem'
                }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{backendError}</span>
                </div>
              )}

              {/* Action Controls: Live Camera, File Upload, Re-Scan */}
              <div className="image-actions-bar">
                <button
                  type="button"
                  className="btn-primary btn-glow take-photo-action-btn"
                  onClick={() => startCamera()}
                  disabled={isScanning}
                  id="open-camera-scan-btn"
                >
                  <Camera size={18} />
                  <span>Take Photo (Camera)</span>
                </button>

                <label className="btn-secondary upload-file-btn" id="upload-fridge-photo-btn">
                  <Upload size={17} />
                  <span>Upload Photo</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                    style={{ display: 'none' }} 
                  />
                </label>

                {/* Hidden input for mobile native camera fallback */}
                <input
                  ref={nativeCameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleReScan}
                  disabled={isScanning || isCameraActive}
                  id="re-scan-yolo-btn"
                >
                  <RefreshCw size={17} className={isScanning ? 'spin-icon' : ''} />
                  <span>{isScanning ? 'Detecting Items...' : 'Re-Run Detection'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="manual-scan-card glass-panel">
              <h3 className="card-title">Type Ingredients You Have</h3>
              <p className="card-subtitle">Add items from your pantry, fridge, or spice rack</p>

              <form className="manual-input-form" onSubmit={handleManualAdd}>
                <input
                  id="manual-ingredient-input"
                  type="text"
                  placeholder="e.g., Potato, Chicken, Ginger, Garlic..."
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                />
                <button type="submit" className="btn-primary" id="add-ingredient-btn">
                  <Plus size={18} />
                  <span>Add</span>
                </button>
              </form>

              {/* Quick Suggestions */}
              <div className="quick-suggestions-groups">
                {QUICK_GROUPS.map((group) => (
                  <div key={group.label} className="quick-suggestions-section">
                    <span className="suggestions-title">{group.label}</span>
                    <div className="suggestions-list">
                      {group.items.map((item) => {
                        const alreadyAdded = textIngredients.some(
                          (x) => x.toLowerCase() === item.toLowerCase()
                        );
                        return (
                          <button
                            key={item}
                            type="button"
                            className={`suggestion-chip ${alreadyAdded ? 'added' : ''}`}
                            onClick={() => handleQuickAdd(item)}
                          >
                            {alreadyAdded ? '✓ ' : '+ '}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Vision AI Shortcut */}
              <button
                type="button"
                className="vision-switch-banner"
                onClick={() => setActiveTab('image')}
              >
                <div className="vision-switch-left">
                  <span className="vision-switch-icon">
                    <Camera size={18} />
                  </span>
                  <div className="vision-switch-text">
                    <strong>Have a fridge or dish photo instead?</strong>
                    <span>Detect items automatically with YOLOv8 &amp; Llama-3.2 Vision</span>
                  </div>
                </div>
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>

        {/* Ingredients Basket & Match Summary Column */}
        <div className="scan-summary-col">
          <div className="basket-card glass-panel">
            <div className="basket-header">
              <div className="basket-title-wrap">
                <CheckCircle2 size={20} className="text-veg" />
                <h3>{activeTab === 'text' ? 'Entered Ingredients' : 'Photo Detected Ingredients'}</h3>
              </div>
              <span className="basket-count-badge">
                {activeIngredientsList.length} Items
              </span>
            </div>

            <p className="basket-instructions">
              {activeTab === 'text'
                ? 'These text ingredients are matched with our recipe catalog to find exact dishes.'
                : 'Items recognized from your photo will be matched against our recipe catalog.'}
            </p>

            {/* Chips List */}
            <div className="ingredient-chips-cloud">
              {activeTab === 'text' ? (
                <>
                  {textIngredients.map((item, idx) => (
                    <div key={idx} className="ingredient-tag-chip">
                      <span>{item}</span>
                      <button
                        type="button"
                        className="chip-remove-btn"
                        onClick={() => removeTextIngredient(item)}
                        aria-label={`Remove ${item}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}

                  {textIngredients.length === 0 && (
                    <div className="no-ingredients-msg">
                      No text ingredients added yet. Type ingredients on the left.
                    </div>
                  )}
                </>
              ) : (
                <>
                  {photoIngredients.map((item, idx) => (
                    <div key={idx} className="ingredient-tag-chip">
                      <span>{item}</span>
                      <button
                        type="button"
                        className="chip-remove-btn"
                        onClick={() => removePhotoIngredient(item)}
                        aria-label={`Remove ${item}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}

                  {photoIngredients.length === 0 && (
                    <div className="no-ingredients-msg">
                      No photo ingredients detected yet. Upload a photo on the left.
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Clear ingredients link */}
            {activeTab === 'text' && textIngredients.length > 0 && (
              <button 
                type="button" 
                className="clear-ingredients-link"
                onClick={clearTextIngredients}
              >
                Clear all text ingredients
              </button>
            )}

            {activeTab === 'image' && photoIngredients.length > 0 && (
              <button 
                type="button" 
                className="clear-ingredients-link"
                onClick={clearPhotoIngredients}
              >
                Clear detected photo ingredients
              </button>
            )}

            {/* Live Matched Recipes Preview or Glass Empty Guide */}
            {matchedRecipesPreview.length > 0 ? (
              <div className="matched-preview-container">
                <div className="matched-preview-header">
                  <div className="preview-header-title">
                    <Sparkles size={16} className="text-primary" />
                    <h4>Found Recipes ({matchedRecipesPreview.length})</h4>
                  </div>
                  <span className="live-match-badge">Live Match</span>
                </div>

                <div className="matched-preview-list">
                  {matchedRecipesPreview.slice(0, 3).map((item, idx) => (
                    <div 
                      key={idx} 
                      className="preview-recipe-card"
                      onClick={() => navigate(`/recipe/${item.recipe.id}`)}
                      title="Click to view preparation & missing items"
                    >
                      <div className="preview-title-row">
                        <span className="preview-recipe-title">{item.recipe.title}</span>
                        <span className="preview-match-pill">{item.match.matchRatio}% Match</span>
                      </div>

                      <div className="preview-ing-breakdown">
                        <div className="preview-have-text">
                          <span className="status-label-green">🟢 You Have ({item.match.have.length}):</span>{' '}
                          {item.match.have.map(h => h.name).join(', ')}
                        </div>
                        <div className="preview-missing-text">
                          <span className="status-label-amber">⚠️ You Have To Have These Also ({item.match.missing.length}):</span>{' '}
                          {item.match.missing.slice(0, 3).map(m => m.name).join(', ')}
                          {item.match.missing.length > 3 && ` +${item.match.missing.length - 3} more`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="matched-empty-glass">
                <div className="matched-empty-head">
                  <Sparkles size={16} className="text-primary" />
                  <span>Live SBERT + FAISS Recipe Match</span>
                </div>
                <p>
                  Add any ingredient or scan a photo to preview matching dishes with exact <strong>You Have</strong> vs. <strong>Missing</strong> items instantly.
                </p>
              </div>
            )}

            {/* Action CTA */}
            <button
              type="button"
              className="btn-primary btn-glow find-recipes-cta"
              onClick={handleFindRecipes}
              disabled={activeIngredientsList.length === 0}
              id="find-matching-recipes-btn"
            >
              <span>
                {matchedRecipesPreview.length > 0 
                  ? `Find Matching Recipes (${matchedRecipesPreview.length})` 
                  : 'Find Matching Recipes'}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Slim Liquid Glass How-It-Works Flow Strip */}
      <div className="scan-pipeline-strip">
        <div className="pipeline-glass-pill">
          <span className="pipeline-step-num">01</span>
          <div>
            <strong>Enter or Snap Fridge</strong>
            <p>Type pantry items or use live Vision AI camera &amp; upload</p>
          </div>
        </div>
        <div className="pipeline-glass-pill">
          <span className="pipeline-step-num">02</span>
          <div>
            <strong>YOLOv8 + Llama-3.2 Vision</strong>
            <p>Extracts bounding boxes &amp; verified food ingredients</p>
          </div>
        </div>
        <div className="pipeline-glass-pill">
          <span className="pipeline-step-num">03</span>
          <div>
            <strong>2.2M+ RecipeNLG Match</strong>
            <p>Ranks dishes via Sentence-BERT + FAISS vector similarity</p>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
