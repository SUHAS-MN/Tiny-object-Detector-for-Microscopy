from ultralytics import YOLO
from PIL import Image
import os

# YOLO model
MODEL_PATH = "runs/detect/train7/weights/best.pt"

# Local test image
IMAGE_LOCAL = "test5.jpg"

# Load model
model = YOLO(MODEL_PATH)

if not os.path.exists(IMAGE_LOCAL):
    raise Exception(f"Image not found: {IMAGE_LOCAL}")

# RL placeholders
# Start with some confidence threshold as "policy"
policy_conf_threshold = 0.25
learning_rate = 0.05

def compute_reward(detections):
    # Simple reward: +1 per detected cell
    return sum(detections.values())

# RL 
for episode in range(5):  # 5 "attempts" on the same image
    print(f"\n--- Episode {episode+1} ---")
    
    # Run YOLO prediction using current "policy"
    results = model.predict(source=IMAGE_LOCAL, imgsz=640, conf=policy_conf_threshold)

    # Count detections
    counts = {"RBC": 0, "WBC": 0, "Platelets": 0}
    for r in results:
        for box in r.boxes.data.tolist():
            class_id = int(box[5])
            class_name = model.names[class_id]
            if class_name in counts:
                counts[class_name] += 1

    total_detections = sum(counts.values())
    reward = compute_reward(counts)

    # Simple policy update: if reward is 0, lower threshold to try harder
    if reward == 0:
        policy_conf_threshold = max(0.05, policy_conf_threshold - learning_rate)
    else:
        # if reward is good, slightly increase threshold to reduce false positives
        policy_conf_threshold = min(0.9, policy_conf_threshold + learning_rate)

    # Save annotated image
    annotated_path = f"annotated_episode{episode+1}_{IMAGE_LOCAL}"
    annotated_img = results[0].plot()
    Image.fromarray(annotated_img).save(annotated_path)

    # Print results
    print("Detections:", counts)
    print("Total:", total_detections, "| Reward:", reward)
    print("Updated policy confidence threshold:", policy_conf_threshold)
    print(f"Annotated image saved at: {os.path.abspath(annotated_path)}")