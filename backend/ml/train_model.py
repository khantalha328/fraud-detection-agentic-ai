import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score, precision_score, recall_score, f1_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

def train_model():
    # Define paths
    dataset_path = os.path.join(os.path.dirname(__file__), '../../dataset/paysim.csv')
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    
    print(f"Loading dataset from {dataset_path}...")
    # Read dataset
    # PaySim columns: step,type,amount,nameOrig,oldbalanceOrg,newbalanceOrig,nameDest,oldbalanceDest,newbalanceDest,isFraud,isFlaggedFraud
    df = pd.read_csv(dataset_path)
    
    print("Cleaning data and preprocessing...")
    # Drop unnecessary columns
    df = df.drop(['nameOrig', 'nameDest', 'isFlaggedFraud'], axis=1)
    
    # Label encode 'type'
    le = LabelEncoder()
    df['type'] = le.fit_transform(df['type'])
    
    # Features and Target
    X = df.drop('isFraud', axis=1)
    y = df['isFraud']
    
    # Split data (using a subset for faster training if needed, but here we use 20% test)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("Training Random Forest model (this may take a few minutes)...")
    # Train Random Forest (using fewer estimators and parallel jobs for speed)
    model = RandomForestClassifier(n_estimators=50, max_depth=10, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    
    print("Testing model performance...")
    y_pred = model.predict(X_test)
    
    # Metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    
    print(f"Accuracy:  {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall:    {recall:.4f}")
    print(f"F1-Score:  {f1:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    print(f"Saving model to {model_path}...")
    # Save model and label encoder
    joblib.dump({'model': model, 'label_encoder': le}, model_path)
    print("Model saved successfully!")

if __name__ == "__main__":
    train_model()
