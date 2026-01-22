from flask import Blueprint, jsonify, request

from server.utils import analyze_blink, decode_image_from_base64, log_event

liveness_bp = Blueprint("liveness", __name__)


@liveness_bp.route("/api/liveness", methods=["POST"])
def liveness():
    payload = request.get_json(silent=True) or {}
    frames = payload.get("frames", [])
    if not frames or not isinstance(frames, list):
        return jsonify({"error": "frames must be a non-empty list."}), 400

    decoded_frames = []
    for frame in frames:
        image, _ = decode_image_from_base64(frame)
        if image is not None:
            decoded_frames.append(image)

    if not decoded_frames:
        return jsonify({"error": "No valid frames."}), 400

    blink_detected, ear_values = analyze_blink(decoded_frames)
    response = {
        "blink_detected": blink_detected,
        "ear_values": [round(ear, 4) if ear is not None else None for ear in ear_values],
        "frame_count": len(decoded_frames),
    }
    log_event("liveness_check", detail=f"blink={blink_detected}")
    return jsonify(response)
