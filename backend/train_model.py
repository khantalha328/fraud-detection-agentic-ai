import os
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib

def main():
    print("--- Initializing Multi-Agent ML Classifier Training ---")
    
    # 1. Load sample wallets dataset
    dataset_path = os.path.join("datasets", "raw", "sample_wallets.csv")
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Missing training dataset: '{dataset_path}'")
        
    df = pd.read_csv(dataset_path)
    print(f"Loaded training dataset containing {len(df)} records.")

    # 2. Extract features and target labels
    features = [
        "tx_count", 
        "total_received", 
        "total_sent", 
        "avg_tx_value", 
        "unique_senders", 
        "unique_receivers", 
        "rapid_outflow_count", 
        "suspicious_interaction_count"
    ]
    
    X = df[features]
    y = df["is_fraud"]

    # 3. Train/Test splitting
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    print(f"Splitting done: {len(X_train)} training rows, {len(X_test)} evaluation rows.")

    # 4. Train RandomForestClassifier
    print("Fitting Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    model.fit(X_train, y_train)

    # 5. Evaluate Model
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Training Accuracy on test set: {accuracy * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

    # 6. Save model binary
    models_dir = "models"
    os.makedirs(models_dir, exist_ok=True)
    model_output_path = os.path.join(models_dir, "fraud_model.joblib")
    
    joblib.dump(model, model_output_path)
    print(f"Model saved successfully to: '{model_output_path}'")
    
    # Save a processed copy of dataset for record
    processed_dir = os.path.join("datasets", "processed")
    os.makedirs(processed_dir, exist_ok=True)
    processed_dataset_path = os.path.join(processed_dir, "sample_wallets_processed.csv")
    df.to_csv(processed_dataset_path, index=False)
    print(f"Processed dataset copy archived at: '{processed_dataset_path}'")
    print("--- ML Classifier Training Complete ---")

if __name__ == "__main__":
    main()
