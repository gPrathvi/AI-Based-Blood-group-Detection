import os
import tensorflow as tf

IMG_SIZE = (224, 224)
BATCH_SIZE = 32

def load_dataset(dataset_path="datasets"):
    """
    Loads dataset with subfolders as class labels.
    Example:
        datasets/
            A+/
            A-/
            B+/
            ...
    """
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"❌ Dataset folder not found at {dataset_path}")

    train_ds = tf.keras.preprocessing.image_dataset_from_directory(
        dataset_path,
        validation_split=0.2,
        subset="training",
        seed=42,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE
    )

    val_ds = tf.keras.preprocessing.image_dataset_from_directory(
        dataset_path,
        validation_split=0.2,
        subset="validation",
        seed=42,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE
    )

    # **Get class names before applying map**
    class_names = train_ds.class_names
    print(f"✅ Classes detected: {class_names}")

    # Normalize images to [0,1]
    normalization_layer = tf.keras.layers.Rescaling(1./255)
    train_ds = train_ds.map(lambda x, y: (normalization_layer(x), y))
    val_ds = val_ds.map(lambda x, y: (normalization_layer(x), y))

    return train_ds, val_ds, class_names
