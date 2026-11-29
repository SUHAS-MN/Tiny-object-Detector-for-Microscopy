from ultralytics import YOLO
import numpy as np

# Load model (UPDATE PATH if needed)
model = YOLO("runs/detect/train7/weights/best.pt")

# Run prediction
results = model("test.jpg")

# Class names (same order as training)
classes = ["RBC", "WBC", "Platelets"]

counts = {cls: 0 for cls in classes}

boxes = results[0].boxes

# --- COUNT + CONFIDENCE ---
total = len(boxes)

confidences = []
for box in boxes:
    class_id = int(box.cls[0])
    class_name = classes[class_id]
    counts[class_name] += 1
    confidences.append(float(box.conf[0]))

avg_conf = sum(confidences) / len(confidences) if confidences else 0

# --- EXTRACT VALUES ---
RBC = counts["RBC"]
WBC = counts["WBC"]
Platelets = counts["Platelets"]

wbc_ratio = WBC / (RBC + 1)
platelet_ratio = Platelets / (RBC + 1)

# --- STATE LOGIC (IMPORTANT) ---
if total == 0 or avg_conf < 0.3:
    state = "uncertain"
elif wbc_ratio > 0.2:
    state = "high_wbc"
elif platelet_ratio < 0.05:
    state = "low_platelet"
else:
    state = "normal"

# --- RL Q-TABLE ---
Q = {
    "normal": [1, 0, 0, 0],
    "high_wbc": [0, 2, 1, 0],
    "low_platelet": [0, 1, 2, 0],
    "uncertain": [0, 0, 0, 3]
}

actions = [
    "Normal",
    "Infection Likely",
    "Critical Condition",
    "Uncertain - Retake Sample"
]

# --- DECISION ---
action_index = np.argmax(Q[state])
decision = actions[action_index]

# --- OUTPUT ---
print("\n===== FINAL REPORT =====")
print(f"RBC: {RBC}")
print(f"WBC: {WBC}")
print(f"Platelets: {Platelets}")
print(f"Total detections: {total}")
print(f"Avg confidence: {round(avg_conf, 2)}")
print(f"State: {state}")
print(f"Diagnosis: {decision}")