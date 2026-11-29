from flask import Flask, request, jsonify
from ultralytics import YOLO
import os
from PIL import Image
import requests  # to send response to another endpoint

# Initialize Flask app
app = Flask(__name__)

# Load your trained YOLO model
model = YOLO("runs/detect/train7/weights/best.pt")  # Replace with your best.pt path

# Global variable to store the latest uploaded JSON data
latest_request = {}

# Optional backend endpoint to forward the response
forward_endpoint = "http://localhost:8000/api/v1/auth/mlForm"

# Endpoint to receive data from backend
@app.route('/upload', methods=['POST'])
def upload_data():
    global latest_request
    data = request.get_json()  # Get JSON data from request
    if not data:
        return jsonify({"error": "No JSON data provided"}), 400

    # Store the data in the global variable
    latest_request = data
    return jsonify({"message": "Data received successfully", "data": latest_request}), 200


# Endpoint to run AI prediction using the stored data
@app.route("/run_prediction", methods=["POST"])
def predict():
    global latest_request, forward_endpoint
    try:
        if not latest_request:
            return jsonify({"error": "No data uploaded yet"}), 400

        # Extract info from stored data
        image_name = latest_request.get("image")
        category = latest_request.get("category")
        user_name = latest_request.get("name")

        # Check if image exists
        if not os.path.exists(image_name):
            return jsonify({"error": f"Image {image_name} not found"}), 400

        # Run YOLO detection
        results = model.predict(source=image_name, imgsz=640)

        # Count detections per class
        counts = {"RBC":0, "WBC":0, "Platelets":0}
        for r in results:
            for box in r.boxes.data.tolist():  # [x1,y1,x2,y2,conf,class]
                class_id = int(box[5])
                class_name = model.names[class_id]
                if class_name in counts:
                    counts[class_name] += 1

        total_detections = sum(counts.values())
        state = "uncertain" if total_detections == 0 else "detected"
        diagnosis = "Uncertain - Retake Sample" if state=="uncertain" else "Sample analyzed"

        # Save annotated image
        annotated_path = f"annotated_{os.path.basename(image_name)}"
        annotated_img = results[0].plot()  # returns numpy array
        Image.fromarray(annotated_img).save(annotated_path)

        # Convert all response values to strings
        response_data = {
            "counts": {k: str(v) for k, v in counts.items()},
            "total_detections": str(total_detections),
            "state": str(state),
            "diagnosis": str(diagnosis),
            "annotated_image": str(annotated_path)
        }

        # Forward to external endpoint if specified
        if forward_endpoint:
            try:
                requests.post(forward_endpoint, json=response_data)
            except Exception as e:
                print(f"Warning: Failed to forward response: {e}")

        # Return response locally
        return jsonify(response_data), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    # Run on port 5000 to avoid conflicts with backend
    app.run(host="0.0.0.0", port=5000, debug=True)