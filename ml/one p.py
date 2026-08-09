import pandas as pd 
import numpy as np 
import seaborn as sns 
import matplotlib.pyplot as plt 
from sklearn.decomposition import PCA 
from sklearn.preprocessing import StandardScaler 
# Load the Iris dataset 
iris = sns.load_dataset('iris') 
# Display first few rows of the dataset 
print(iris.head()) 
# Select numerical columns for PCA 
numerical_data = iris.drop(columns=['species']) 
# Standardize the data: Mean = 0, Standard Deviation = 1 
scaler = StandardScaler() 
scaled_data = scaler.fit_transform(numerical_data) 
# Apply PCA to reduce the data from 4 features to 2 components 
pca = PCA(n_components=2) 
principal_components = pca.fit_transform(scaled_data) 
# Convert the result into a DataFrame for easy visualization 
pca_df = pd.DataFrame(data=principal_components, columns=['PC1', 'PC2']) 
# Add the species column for color coding in the plot 
pca_df['species'] = iris['species'] 
# Print the first few rows of the PCA result 
print(pca_df.head()) 
# Plotting the PCA result 
plt.figure(figsize=(8, 6)) 
sns.scatterplot(x='PC1', y='PC2', hue='species', data=pca_df, palette='viridis', s=100) 
plt.title('PCA: Iris Dataset (4 to 2 features)') 
plt.xlabel('Principal Component 1') 
plt.ylabel('Principal Component 2') 
plt.legend(title='Species') 
plt.show() 