import os
import xml.etree.ElementTree as ET
import shutil

xml_folder = r"C:\Users\janya\OneDrive\Desktop\hackathon-ai\BCCD\Annotations"
image_folder = r"C:\Users\janya\OneDrive\Desktop\hackathon-ai\BCCD\JPEGImages"

output_labels = r"C:\Users\janya\OneDrive\Desktop\hackathon-ai\dataset\labels\train"
output_images = r"C:\Users\janya\OneDrive\Desktop\hackathon-ai\dataset\images\train"

classes = ["RBC", "WBC", "Platelets"]

os.makedirs(output_labels, exist_ok=True)
os.makedirs(output_images, exist_ok=True)

for xml_file in os.listdir(xml_folder):
    tree = ET.parse(os.path.join(xml_folder, xml_file))
    root = tree.getroot()

    filename = root.find("filename").text
    width = int(root.find("size/width").text)
    height = int(root.find("size/height").text)

    label_path = os.path.join(output_labels, filename.replace(".jpg", ".txt"))

    with open(label_path, "w") as f:
        for obj in root.findall("object"):
            class_name = obj.find("name").text
            if class_name not in classes:
                continue
            class_id = classes.index(class_name)
            bndbox = obj.find("bndbox")
            xmin = int(bndbox.find("xmin").text)
            ymin = int(bndbox.find("ymin").text)
            xmax = int(bndbox.find("xmax").text)
            ymax = int(bndbox.find("ymax").text)

            x_center = (xmin + xmax) / 2 / width
            y_center = (ymin + ymax) / 2 / height
            w = (xmax - xmin) / width
            h = (ymax - ymin) / height

            f.write(f"{class_id} {x_center} {y_center} {w} {h}\n")

    src_img = os.path.join(image_folder, filename)
    dst_img = os.path.join(output_images, filename)
    if os.path.exists(src_img):
        shutil.copy(src_img, dst_img)

print("DONE")