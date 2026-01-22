import React, { useRef, useState } from "react";

const CapturePanel = ({ onCapture, onFileSelect, imagePreview }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState("idle");

  const startCamera = async () => {
    try {
      setStatus("connecting");
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    setStream(null);
    setStatus("idle");
  };

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg");
    onCapture(dataUrl);
  };

  const handleFileChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="glass rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-ocean/80">Capture</p>
          <h3 className="text-xl font-display text-white">Live Capture Studio</h3>
          <p className="text-sm text-mist/70">Use your camera or upload a clear portrait.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={startCamera}
            className="rounded-full bg-ocean/90 px-4 py-2 text-xs font-semibold text-white hover:bg-ocean disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            disabled={status === "connecting" || status === "ready"}
          >
            Start camera
          </button>
          <button
            onClick={stopCamera}
            className="rounded-full border border-mist/30 px-4 py-2 text-xs font-semibold text-mist hover:border-mist"
            type="button"
          >
            Stop
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <div className="panel rounded-2xl p-3">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="aspect-video w-full rounded-xl object-cover"
            />
            <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs text-mist">
              {status === "ready" && "Live"}
              {status === "connecting" && "Connecting..."}
              {status === "error" && "Camera blocked"}
              {status === "idle" && "Camera idle"}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-mist/70">Keep your face centered and well lit.</span>
            <button
              onClick={captureFrame}
              className="rounded-full bg-sunrise/90 px-4 py-2 text-xs font-semibold text-white hover:bg-sunrise disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              disabled={status !== "ready"}
            >
              Capture
            </button>
          </div>
        </div>

        <label className="panel flex flex-col items-center justify-center rounded-2xl border border-dashed border-mist/30 bg-slate/30 p-4 text-center">
          <span className="text-sm text-mist/80">Upload a file instead</span>
          <span className="mt-1 text-xs text-mist/50">JPEG or PNG, front-facing.</span>
          <div className="mt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-mist/40 px-4 py-2 text-xs font-semibold text-mist hover:border-mist">
              <span>Choose file</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="mt-4 aspect-video w-full rounded-xl object-cover"
            />
          )}
        </label>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CapturePanel;
