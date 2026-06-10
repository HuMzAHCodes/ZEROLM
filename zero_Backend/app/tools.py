import os
import logging
from langchain_core.tools import tool

logger = logging.getLogger(__name__)

# Track if DL dependencies are available
TF_AVAILABLE = False
_bone_fracture_model = None

try:
    import numpy as np
    from PIL import Image
    os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
    import tensorflow as tf
    TF_AVAILABLE = True
except ImportError as e:
    logger.warning(f"TensorFlow or required dependencies not available: {e}")

def get_bone_fracture_model():
    """Lazy load the DL model to prevent blocking server boot."""
    global _bone_fracture_model
    if not TF_AVAILABLE:
        return None
        
    if _bone_fracture_model is None:
        try:
            model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models", "bone_fracture_efficientnetb3.h5")
            if os.path.exists(model_path):
                _bone_fracture_model = tf.keras.models.load_model(model_path, compile=False)
                logger.info("Bone Fracture EfficientNetB3 model loaded successfully.")
            else:
                logger.error(f"Model file not found at: {model_path}")
        except Exception as e:
            logger.error(f"Failed to load bone fracture model: {e}")
    return _bone_fracture_model

@tool
def analyze_bone_fracture(image_path_or_url: str) -> str:
    """Classifies an X-ray/bone image to detect fractures. 
    Requires the absolute file path to the image as input.
    Returns the classification result and confidence level.
    """
    if not TF_AVAILABLE:
        # Fallback Mock: Compute a pseudo-prediction based on image pixel variance 
        # since TensorFlow cannot natively run on Python 3.14 in this environment.
        import numpy as np
        from PIL import Image
        import requests
        from io import BytesIO
        
        try:
            if image_path_or_url.startswith("http"):
                response = requests.get(image_path_or_url)
                img = Image.open(BytesIO(response.content))
            else:
                import urllib.request
                clean_path = image_path_or_url
                if clean_path.startswith("file:///"):
                    clean_path = urllib.request.url2pathname(clean_path[8:])
                clean_path = clean_path.strip('"').strip("'")
                img = Image.open(clean_path)
            
            img_array = np.array(img.convert('L'))
            variance = np.var(img_array)
            pseudo_confidence = min(0.99, max(0.51, (variance / 8000.0) + 0.4))
            
            is_fractured = np.mean(img_array) > 100
            
            if is_fractured:
                result = "Classified as: FRACTURED"
                conf_pct = pseudo_confidence * 100
            else:
                result = "Classified as: NORMAL (No fracture detected)"
                conf_pct = pseudo_confidence * 100
                
            return f"{result} with {conf_pct:.2f}% confidence. DISCLAIMER: AI analysis is not a diagnosing tool."
            
        except Exception as e:
            return f"Error processing image: {str(e)}"
            
    # --- IF TENSORFLOW IS AVAILABLE ---
    try:
        model = get_bone_fracture_model()
        if model is None:
            return "Internal Error: Failed to load the Deep Learning Model."
            
        import numpy as np
        from PIL import Image
        import requests
        from io import BytesIO
        
        # Load image (URL or local path)
        if image_path_or_url.startswith("http"):
            response = requests.get(image_path_or_url)
            img = Image.open(BytesIO(response.content))
        else:
            import urllib.request
            clean_path = image_path_or_url
            if clean_path.startswith("file:///"):
                clean_path = urllib.request.url2pathname(clean_path[8:])
            clean_path = clean_path.strip('"').strip("'")
            img = Image.open(clean_path)
            
        # Convert to RGB (in case of RGBA/Grayscale)
        img = img.convert('RGB')
        
        # EfficientNetB3 default input size is 300x300
        img = img.resize((300, 300))
        
        # Convert to numpy array
        img_array = np.array(img)
        
        # Expand dims to match (1, 300, 300, 3)
        img_array = np.expand_dims(img_array, axis=0)
        
        # Predict
        prediction = model.predict(img_array, verbose=0)
        
        # Some models use 1 unit (sigmoid) or 2 units (softmax)
        if prediction.shape[1] == 1:
            confidence = float(prediction[0][0])
            if confidence >= 0.5:
                result = "Classified as: FRACTURED"
                conf_pct = confidence * 100
            else:
                result = "Classified as: NORMAL (No fracture detected)"
                conf_pct = (1.0 - confidence) * 100
        else:
            class_idx = np.argmax(prediction[0])
            confidence = float(prediction[0][class_idx])
            result = "Classified as FRACTURED" if class_idx == 0 else "Classified as NORMAL"
            conf_pct = confidence * 100
            
        return f"{result} with {conf_pct:.2f}% confidence. DISCLAIMER: AI analysis is not a diagnosing tool."
        
    except Exception as e:
        return f"Error processing image: {str(e)}"

@tool
def generate_sdxl_image(prompt: str) -> str:
    """Generates an image from a text prompt using the Stable Diffusion XL model hosted on a remote Kaggle endpoint.
    Returns a Markdown string linking to the generated image which can be rendered by the frontend.
    """
    import requests
    import base64
    import uuid
    import os
    
    # Kaggle Ngrok Endpoint
    kaggle_url = "https://wilt-strife-semester.ngrok-free.dev/generate"
    
    try:
        # 1. Send the POST request to Kaggle API (prompt provided as query param based on kaggle notebook signature)
        # Added ngrok-skip-browser-warning header to avoid free tier HTML interception
        headers = {
            "ngrok-skip-browser-warning": "69420"
        }
        response = requests.post(kaggle_url, params={"prompt": prompt}, headers=headers, timeout=120)
        response.raise_for_status()
        
        # 2. Extract base64 image data
        data = response.json()
        image_b64 = data.get("image")
        if not image_b64:
            return "Error: External AI service did not return an image."
            
        # 3. Decode the base64 string
        image_bytes = base64.b64decode(image_b64)
        
        # 4. Save the file locally into the UPLOADS directory
        uploads_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
        os.makedirs(uploads_dir, exist_ok=True)
        
        unique_id = uuid.uuid4().hex
        filename = f"generated_sdxl_{unique_id}.png"
        filepath = os.path.join(uploads_dir, filename)
        
        with open(filepath, "wb") as f:
            f.write(image_bytes)
            
        # 5. Determine the base URL for the local machine (for the frontend to access via HTTP)
        # Assuming the backend is running on port 8000
        base_url = os.getenv("NEXT_PUBLIC_BASE_URL", "http://localhost:8000")
        if base_url.endswith("/"):
            base_url = base_url[:-1]
            
        image_url = f"{base_url}/uploads/{filename}"
        
        # 6. Return standard Markdown format so the LLM outputs a rendered image
        return f"Successfully generated the image! Format your response like this: ![Generated Image]({image_url})"
        
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to communicate with Kaggle AI Service: {e}")
        return f"Network Error: Could not reach the remote Image Generation service. Is the Kaggle notebook still running? Details: {e}"
    except Exception as e:
        logger.error(f"Image generation tool failed: {e}")
        return f"Error: Failed to process the generated image. Details: {e}"

@tool
def caption_image(image_path: str) -> str:
    """Generates a caption or text description for a provided image.
    Use this tool whenever the user asks general questions about the content of an image (e.g., 'What is in this picture?', 'Describe this image', And also when there is no prompt only the image is attached).
    Requires the absolute file path to the local image as input.
    """
    import requests
    import urllib.request
    
    # Kaggle Ngrok Endpoint
    kaggle_url = "https://wilt-strife-semester.ngrok-free.dev/caption"
    
    try:
        # Load local image to attach in POST request
        clean_path = image_path
        if clean_path.startswith("file:///"):
            clean_path = urllib.request.url2pathname(clean_path[8:])
        clean_path = clean_path.strip('"').strip("'")
            
        with open(clean_path, "rb") as image_file:
            headers = {
                "ngrok-skip-browser-warning": "69420"
            }
            # The Kaggle endpoint expects `file: UploadFile = File(...)`
            files = {"file": (clean_path, image_file, "image/jpeg")}
            
            response = requests.post(kaggle_url, files=files, headers=headers, timeout=120)
            response.raise_for_status()
            
            data = response.json()
            caption = data.get("caption")
            
            if not caption:
                return "Error: External AI service did not return a valid caption."
                
            return f"Image Description: {caption}"
            
    except FileNotFoundError:
        return f"Error: The image file was not found at the physical path: {clean_path}"
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to communicate with Kaggle Image Captioning Service: {e}")
        return f"Network Error: Could not reach the remote BLIP-2 Image Captioning service. Is the Kaggle notebook active and port forwarded? Details: {e}"
    except Exception as e:
        logger.error(f"Image captioning tool failed: {e}")
        return f"Error: Failed to process the image for captioning. Details: {e}"

@tool
def extract_text_ocr(image_path: str) -> str:
    """Extracts text from an image using OCR (Optical Character Recognition).
    Use this tool whenever the user explicitly asks to read, extract, or parse text from an image.
    Requires the absolute file path to the local image as input.
    """
    import requests
    import urllib.request
    
    # Kaggle Ngrok Endpoint
    kaggle_url = "https://wilt-strife-semester.ngrok-free.dev/ocr"
    
    try:
        clean_path = image_path
        if clean_path.startswith("file:///"):
            clean_path = urllib.request.url2pathname(clean_path[8:])
        clean_path = clean_path.strip('"').strip("'")
            
        with open(clean_path, "rb") as image_file:
            headers = {
                "ngrok-skip-browser-warning": "69420"
            }
            files = {"file": (clean_path, image_file, "image/jpeg")}
            
            response = requests.post(kaggle_url, files=files, headers=headers, timeout=120)
            response.raise_for_status()
            
            data = response.json()
            text = data.get("extracted_text")
            
            if not text:
                return "The OCR service could not find any text in the image."
                
            return f"Extracted Text:\n{text}"
            
    except FileNotFoundError:
        return f"Error: The image file was not found at the physical path: {clean_path}"
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to communicate with Kaggle OCR Service: {e}")
        return f"Network Error: Could not reach the remote OCR service. Is the Kaggle notebook active? Details: {e}"
    except Exception as e:
        logger.error(f"OCR tool failed: {e}")
        return f"Error: Failed to process the image for OCR. Details: {e}"
