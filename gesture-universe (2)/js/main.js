(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const canvas = $("#universeCanvas");
  const ctx = canvas.getContext("2d");
  const video = $("#cameraVideo");

  let width = 0, height = 0, pixelRatio = 1;
  let target = { x: 0.5, y: 0.48 };
  let position = { x: 0.5, y: 0.48 };
  let mode = "idle";
  let particles = [];
  let mediaStream = null;
  let hands = null;
  let camera = null;
  let lastGesture = "";
  let animationFrame = 0;

  const colors = ["#5de6ef", "#8b70ff", "#ff62b1", "#b8c7ff", "#ffd28a"];
  const modeInfo = {
    idle: ["✋", "准备探索", "移动鼠标或触摸屏幕，也可开启摄像头"],
    create: ["✋", "创造星球", "张开手掌：能量正在向中心汇聚"],
    grab: ["✦", "捕捉星尘", "捏合手指：星尘被吸引到指尖"],
    navigate: ["〰", "探索轨道", "移动手掌：轨道会跟随你的动作"],
    open: ["✋", "手掌已展开", "检测到张开手掌 · 星球能量增强"],
    pinch: ["🤏", "正在捕捉", "检测到捏合动作 · 星尘正在聚集"],
    move: ["✋", "轨道已移动", "手掌移动中 · 宇宙正在响应"]
  };

  function updateStatus(message) {
    $("#globalStatus").textContent = message;
  }

  function setMode(nextMode, manual = true) {
    mode = nextMode;
    const info = modeInfo[nextMode] || modeInfo.idle;
    $("#readoutIcon").textContent = info[0];
    $("#readoutTitle").textContent = info[1];
    $("#readoutHint").textContent = info[2];
    $("#modeLabel").textContent = nextMode === "idle" ? "等待手势" : "交互已触发";
    document.querySelectorAll(".gesture-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.mode === nextMode);
    });
    if (manual) updateStatus(`交互模式已切换 · ${info[1]}`);
    if (["create", "open"].includes(nextMode)) burst(22);
    if (["grab", "pinch"].includes(nextMode)) burst(10);
  }

  function makeParticle() {
    return {
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * Math.min(width, height) * 0.42,
      size: Math.random() * 1.8 + 0.3,
      speed: (Math.random() * 0.0015 + 0.0003) * (Math.random() > 0.5 ? 1 : -1),
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.6 + 0.2,
      phase: Math.random() * 8
    };
  }

  function burst(amount) {
    for (let i = 0; i < amount; i += 1) particles.push(makeParticle());
    if (particles.length > 500) particles = particles.slice(-500);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    particles = Array.from({ length: Math.max(120, Math.floor(width * height / 2200)) }, makeParticle);
  }

  function draw(timestamp) {
    ctx.clearRect(0, 0, width, height);
    position.x += (target.x - position.x) * 0.05;
    position.y += (target.y - position.y) * 0.05;

    const centerX = width * (0.5 + (position.x - 0.5) * 0.22);
    const centerY = height * (0.49 + (position.y - 0.5) * 0.18);
    const radius = Math.min(width, height) * 0.23;
    const energy = ["create", "open"].includes(mode) ? 1.2 : 1;

    const glow = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, radius * 1.9);
    glow.addColorStop(0, "#8b70ff55");
    glow.addColorStop(0.5, "#5de6ef12");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(timestamp * (0.00012 + i * 0.00006) * (i === 1 ? -1 : 1) + (position.x - 0.5) * 0.6);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1 + i * 0.24), radius * (0.65 + i * 0.14), i * 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? "#5de6ef66" : "#9787ff4d";
      ctx.stroke();
      ctx.restore();
    }

    const planetRadius = radius * 0.47 * energy;
    const planet = ctx.createRadialGradient(centerX - planetRadius * 0.35, centerY - planetRadius * 0.4, 2, centerX, centerY, planetRadius * 1.2);
    planet.addColorStop(0, "#c0aaff");
    planet.addColorStop(0.35, "#8b70ff");
    planet.addColorStop(0.75, "#5141b8");
    planet.addColorStop(1, "#25215d");
    ctx.beginPath();
    ctx.arc(centerX, centerY, planetRadius, 0, Math.PI * 2);
    ctx.fillStyle = planet;
    ctx.shadowColor = "#8b70ff";
    ctx.shadowBlur = 35;
    ctx.fill();
    ctx.shadowBlur = 0;

    particles.forEach((particle) => {
      particle.angle += particle.speed;
      particle.radius += (radius * 1.05 - particle.radius) * 0.0006;
      if (["grab", "pinch"].includes(mode)) particle.radius *= 0.997;
      const x = centerX + Math.cos(particle.angle) * particle.radius + (position.x - 0.5) * 35;
      const y = centerY + Math.sin(particle.angle) * particle.radius * 0.72 + (position.y - 0.5) * 35;
      ctx.globalAlpha = particle.opacity * (0.65 + 0.35 * Math.sin(timestamp * 0.002 + particle.phase));
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (mode !== "idle") {
      ctx.beginPath();
      ctx.arc(width * position.x, height * position.y, mode === "pinch" ? 17 : 10, 0, Math.PI * 2);
      ctx.strokeStyle = "#5de6efcc";
      ctx.stroke();
    }
    animationFrame = window.requestAnimationFrame(draw);
  }

  function pointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    target.x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    target.y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  }

  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerdown", (event) => {
    pointerMove(event);
    burst(18);
    if (mode === "idle") setMode("navigate");
  });

  document.querySelectorAll(".gesture-card").forEach((card) => {
    card.addEventListener("click", () => setMode(card.dataset.mode));
  });

  $("#menuToggle").addEventListener("click", () => {
    const nav = $("#mainNav");
    const isOpen = nav.classList.toggle("open");
    $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
  });
  $("#mainNav").querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    $("#mainNav").classList.remove("open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
  }));

  ["#headerStart", "#heroStart", "#cameraStart"].forEach((selector) => {
    $(selector).addEventListener("click", startCamera);
  });
  $("#cameraStop").addEventListener("click", stopCamera);
  $("#resetExperience").addEventListener("click", () => {
    target = { x: 0.5, y: 0.48 };
    setMode("idle");
    burst(20);
    $("#cameraStatus").textContent = mediaStream ? "已重置 · 请将手放入画面" : "等待授权";
  });

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $("#cameraStatus").textContent = "当前环境不支持摄像头，请使用 HTTPS 或 localhost";
      return;
    }
    if (mediaStream) {
      $("#cameraStatus").textContent = "摄像头已经开启，请将手放入画面";
      return;
    }
    try {
      $("#cameraStatus").textContent = "正在请求摄像头权限…";
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false
      });
      video.srcObject = mediaStream;
      $("#cameraPreview").classList.add("active");
      $("#cameraStatus").textContent = "摄像头已开启 · 等待手势";
      updateStatus("摄像头已连接 · 正在尝试识别手部动作");

      if (typeof window.Hands === "undefined") {
        $("#cameraStatus").textContent = "摄像头已开启，但手势识别库未加载";
        return;
      }

      hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.55
      });
      hands.onResults(handleHandResults);

      if (window.Camera) {
        camera = new window.Camera(video, {
          onFrame: async () => {
            if (hands && video.readyState >= 2) await hands.send({ image: video });
          },
          width: 640,
          height: 480
        });
        await camera.start();
      } else {
        const processFrame = async () => {
          if (!mediaStream) return;
          if (hands && video.readyState >= 2) await hands.send({ image: video });
          window.requestAnimationFrame(processFrame);
        };
        processFrame();
      }
    } catch (error) {
      console.error("Camera start failed:", error);
      $("#cameraStatus").textContent = error.name === "NotAllowedError"
        ? "摄像头权限被拒绝，请在浏览器设置中允许访问"
        : "无法启动摄像头，请检查设备或浏览器权限";
      updateStatus("摄像头启动失败 · 鼠标和卡片交互仍可使用");
      stopCamera(false);
    }
  }

  function handleHandResults(results) {
    const landmarks = results.multiHandLandmarks && results.multiHandLandmarks[0];
    if (!landmarks) {
      $("#cameraStatus").textContent = "请将手放入摄像头画面";
      return;
    }

    target.x = 1 - landmarks[8].x;
    target.y = landmarks[8].y;
    $("#cameraStatus").textContent = "已检测到手部 · 正在响应";

    const pinchDistance = Math.hypot(
      landmarks[4].x - landmarks[8].x,
      landmarks[4].y - landmarks[8].y
    );
    const extendedFingers = [8, 12, 16, 20].filter((tip, index) => {
      const pip = [5, 9, 13, 17][index];
      return landmarks[tip].y < landmarks[pip].y - 0.035;
    }).length;

    const detected = pinchDistance < 0.055 ? "pinch" : extendedFingers >= 3 ? "open" : "move";
    if (detected !== lastGesture) {
      setMode(detected, false);
      lastGesture = detected;
      updateStatus(`识别到手势：${modeInfo[detected][1]}`);
    }
  }

  function stopCamera(updateUi = true) {
    if (camera && typeof camera.stop === "function") {
      try { camera.stop(); } catch (error) { console.warn(error); }
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }
    video.srcObject = null;
    $("#cameraPreview").classList.remove("active");
    if (hands && typeof hands.close === "function") {
      try { hands.close(); } catch (error) { console.warn(error); }
    }
    hands = null;
    camera = null;
    lastGesture = "";
    if (updateUi) {
      $("#cameraStatus").textContent = "摄像头已关闭";
      updateStatus("摄像头已关闭 · 交互动画仍可使用");
    }
  }

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("beforeunload", () => {
    stopCamera(false);
    window.cancelAnimationFrame(animationFrame);
  });

  resizeCanvas();
  burst(120);
  draw(0);
})();
