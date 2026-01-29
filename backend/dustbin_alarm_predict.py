import os
import numpy as np
import tensorflow as tf
import cv2
import winsound
import threading
import time

# Load your saved trained model
model = tf.keras.models.load_model('dustbin_alarm_model.keras')

# Configuration
IMG_SIZE = 224
alarm_active = False
alarm_thread = None

def preprocess_image(img):
    """Preprocess image array for prediction"""
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))
    img = tf.keras.applications.mobilenet_v2.preprocess_input(img)
    img = np.expand_dims(img, axis=0)
    return img

def continuous_alarm():
    """Play alarm sound continuously until stopped"""
    global alarm_active
    while alarm_active:
        try:
            winsound.Beep(1000, 500)
            time.sleep(0.2)
        except Exception as e:
            print(f"Alarm error: {e}")
            break

def start_alarm():
    """Start continuous alarm in a background thread"""
    global alarm_active, alarm_thread
    if not alarm_active:
        alarm_active = True
        alarm_thread = threading.Thread(target=continuous_alarm, daemon=True)
        alarm_thread.start()
        print("🚨 ALARM STARTED - Ringing continuously until exit!")

def stop_alarm():
    """Stop the continuous alarm"""
    global alarm_active
    if alarm_active:
        alarm_active = False
        print("✓ Alarm stopped.")

def classify_dustbin_level(is_full, is_empty, is_scattered):
    """Classify dustbin into detailed categories based on probabilities"""
    
    # Determine fill level category
    if is_empty > 0.5:
        level = "Empty (0-10%)"
        status_emoji = "🟢"
    elif is_full > 0.7:
        level = "Overfilled (>90%)"
        status_emoji = "🔴"
    elif is_full > 0.5:
        level = "Full (75-100%)"
        status_emoji = "🟡"
    elif is_full > 0.3:
        level = "Half-filled (25-50%)"
        status_emoji = "🟡"
    else:
        level = "Low-filled (10-25%)"
        status_emoji = "🟢"
    
    # Check for scattered waste
    scattered_status = "Yes" if is_scattered > 0.5 else "No"
    
    return level, scattered_status, status_emoji

def predict_and_alarm(img, threshold=0.5):
    """Predict dustbin state and trigger alarm if needed"""
    preprocessed_img = preprocess_image(img)
    preds = model.predict(preprocessed_img, verbose=0)[0]
    
    is_full, is_empty, is_scattered = preds
    
    # Get detailed classification
    fill_level, scattered_status, status_emoji = classify_dustbin_level(is_full, is_empty, is_scattered)
    
    # Threshold for binary decision
    full_flag = is_full >= threshold
    empty_flag = is_empty >= threshold
    scattered_flag = is_scattered >= threshold
    
    # Display detailed results
    print("\n" + "=" * 60)
    print("📊 DUSTBIN ANALYSIS REPORT")
    print("=" * 60)
    print(f"\n{status_emoji} Fill Level: {fill_level}")
    print(f"🗑️  Scattered Waste: {scattered_status}")
    print("\n--- Prediction Probabilities ---")
    print(f"   Full:      {is_full:.2%}")
    print(f"   Empty:     {is_empty:.2%}")
    print(f"   Scattered: {is_scattered:.2%}")
    print("\n--- Status Flags ---")
    print(f"   Is Full:      {'✓ Yes' if full_flag else '✗ No'}")
    print(f"   Is Empty:     {'✓ Yes' if empty_flag else '✗ No'}")
    print(f"   Is Scattered: {'✓ Yes' if scattered_flag else '✗ No'}")
    
    # Alarm logic
    print("\n--- ALARM STATUS ---")
    if empty_flag or scattered_flag:
        print("⚠️  ALARM: Dustbin needs IMMEDIATE attention!")
        if empty_flag:
            print("   Reason: Dustbin is EMPTY - needs waste collection")
        if scattered_flag:
            print("   Reason: Waste is SCATTERED - needs cleanup")
        start_alarm()
    elif full_flag:
        print("✓ Dustbin is FULL - Normal operation (No alarm)")
        stop_alarm()
    else:
        print("✓ Dustbin is in acceptable state - Monitor closely")
        stop_alarm()
    
    print("=" * 60 + "\n")

def capture_from_camera():
    """Capture image from webcam"""
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("Error: Could not access camera.")
        return
    
    print("\nCamera opened. Press SPACE to capture, or ESC to cancel.")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            print("Error: Could not read frame from camera.")
            break
        
        cv2.imshow('Dustbin Camera - Press SPACE to capture, ESC to cancel', frame)
        
        key = cv2.waitKey(1) & 0xFF
        if key == 32:  # SPACE
            print("\nImage captured! Processing...")
            predict_and_alarm(frame)
            break
        elif key == 27:  # ESC
            print("\nCapture cancelled.")
            break
    
    cap.release()
    cv2.destroyAllWindows()

def process_image_file():
    """Process image from file path"""
    img_path = input("Enter full path of dustbin image: ").strip()
    
    if not os.path.isfile(img_path):
        print("Invalid path or file does not exist. Please try again.")
        return
    
    img = cv2.imread(img_path)
    if img is None:
        print(f"Error: Could not load image from {img_path}")
        return
    
    predict_and_alarm(img)

# Main menu
if __name__ == '__main__':
    print("=" * 60)
    print("🗑️  DUSTBIN MONITORING & ALARM SYSTEM")
    print("=" * 60)
    
    try:
        while True:
            print("\n--- Main Menu ---")
            print("1. Capture from Camera")
            print("2. Load Image from File")
            print("3. Exit")
            
            if alarm_active:
                print("\n🚨 ALARM IS CURRENTLY RINGING!")
            
            choice = input("\nEnter your choice (1/2/3): ").strip()
            
            if choice == '1':
                capture_from_camera()
            elif choice == '2':
                process_image_file()
            elif choice == '3':
                stop_alarm()
                print("Exiting. Goodbye!")
                break
            else:
                print("Invalid choice. Please enter 1, 2, or 3.")
    
    except KeyboardInterrupt:
        stop_alarm()
        print("\nProgram interrupted. Exiting.")
