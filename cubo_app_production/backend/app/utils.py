import re
import unicodedata
import pandas as pd

def slugify(text):
  if pd.isna(text):
    return ""
  text = str(text)
  text = unicodedata.normalize('NFD', text)
  text = "".join(c for c in text if unicodedata.category(c) != 'Mn')
  text = text.replace('ñ', 'n')
  
  text = text.lower()
  text = re.sub(r'[^a-z0-9]+', ' ', text)
  text = re.sub(r'\s+', '_', text).strip('_')
  return text
