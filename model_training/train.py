import os
import tensorflow as tf
from preprocess import load_dataset

EPOCHS = 15
# Path to existing model folder in your project
MODEL_FOLDER = "../backend/model"
MODEL_NAME = "model.h5"  # Save as model.5
MODEL_PATH = os.path.join(MODEL_FOLDER, MODEL_NAME)  

def build_cnn(num_classes):
    model = tf.keras.Sequential([
        tf.keras.layers.Conv2D(32, (3,3), activation="relu", input_shape=(224,224,3)),
        tf.keras.layers.MaxPooling2D(2,2),

        tf.keras.layers.Conv2D(64, (3,3), activation="relu"),
        tf.keras.layers.MaxPooling2D(2,2),

        tf.keras.layers.Conv2D(128, (3,3), activation="relu"),
        tf.keras.layers.MaxPooling2D(2,2),

        tf.keras.layers.Flatten(),
        tf.keras.layers.Dense(128, activation="relu"),
        tf.keras.layers.Dropout(0.5),
        tf.keras.layers.Dense(num_classes, activation="softmax")
    ]) 

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    return model

if __name__ == "__main__":
    # Load dataset
    train_ds, val_ds, class_names = load_dataset("datasets")

    # Build model
    model = build_cnn(num_classes=len(class_names))

    # Train model
    history = model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS)

    # Ensure model folder exists (it should, but just in case)
    os.makedirs(MODEL_FOLDER, exist_ok=True)

    # Save the trained model as 'model.5'
    model.save(MODEL_PATH)
    print(f"✅ Model saved at {MODEL_PATH}")
