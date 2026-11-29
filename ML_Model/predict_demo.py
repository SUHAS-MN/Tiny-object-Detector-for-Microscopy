from ultralytics import YOLO
from PIL import Image
import os

# YOLO model
MODEL_PATH = "runs/detect/train7/weights/best.pt"

# Local test image
IMAGE_LOCAL = "test5.jpg"  

# Load model
model = YOLO(MODEL_PATH)

# Check if image exists
if not os.path.exists(IMAGE_LOCAL):
    raise Exception(f"Image not found: {IMAGE_LOCAL}")

# Run prediction
results = model.predict(source=IMAGE_LOCAL, imgsz=640)

# Count detections
counts = {"RBC": 0, "WBC": 0, "Platelets": 0}
for r in results:
    for box in r.boxes.data.tolist():  # [x1,y1,x2,y2,conf,class]
        class_id = int(box[5])
        class_name = model.names[class_id]
        if class_name in counts:
            counts[class_name] += 1

total_detections = sum(counts.values())
state = "uncertain" if total_detections == 0 else "detected"
diagnosis = "Uncertain - Retake Sample" if state == "uncertain" else "Sample analyzed"

# Save annotated image
annotated_path = f"annotated_{IMAGE_LOCAL}"
annotated_img = results[0].plot()  # returns numpy array
Image.fromarray(annotated_img).save(annotated_path)

# Print results
print("===== DETECTION SUMMARY =====")
for k, v in counts.items():
    print(f"{k}: {v}")
print(f"Total detections: {total_detections}")
print(f"Status: {diagnosis}")
print(f"Annotated image saved at: {os.path.abspath(annotated_path)}")