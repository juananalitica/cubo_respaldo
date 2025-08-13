from fastapi import Depends, Request, UploadFile
from fastapi.responses import JSONResponse
from typing import Annotated

import os
import pandas as pd
import numpy as np

from pathlib import Path
from backend.app.utils import slugify

class DataFrameService:
  DATA_CACHE = {}
  JSON_CACHE = {}
  
  def __init__(self, request: Request) -> None:
    self.request = request
    self.DATA_STORAGE_PATH = Path(__file__).resolve().parent.parent.parent / "data/"

  def handle_keyword_data(self, dataframe: pd.DataFrame):
    df = dataframe.copy()
    df['Tipo Indicador'] = df['Tipo Indicador'].ffill()
    df['Termino'] = df['Termino'].ffill()
    df['Tipo Cartera'] = df.groupby(['Tipo Indicador', 'Termino'])['Tipo Cartera'].transform(lambda x: x.ffill().bfill())

    structured_data = {}
    for _, row in df.iterrows():
      key1 = slugify(row['Tipo Indicador'])
      key2 = slugify(row['Termino'])
      key3 = slugify(row['Subdivision']) if pd.notna(row['Subdivision']) and row['Subdivision'].strip() != '' else key2

      structured_data.setdefault(key1, {}).setdefault(key2, {})[key3] = {
        "definicion": row['Definicion'],
        "calculo": row['Calculo'],
        "tipo_cartera": row['Tipo Cartera']
      }
    return structured_data
    
  def handle_table_data(self, dataframe: pd.DataFrame):
    df = dataframe.copy()
    structured_data = {}

    df['Porcentaje'] = df['Porcentaje'].apply(lambda x: str(x) if pd.notna(x) else '')
    df['Porcentaje'] = df['Porcentaje'].str.replace('%', '').replace('', '0').astype(int)
    df['Cantidad'] = pd.to_numeric(df['Cantidad'], errors='coerce').fillna(0).astype(int)

    for _, row in df.iterrows():
        key1 = slugify(row['Segmento'])
        key2 = slugify(row['Mes'])
        key3 = slugify(row['Etapa'])

        structured_data.setdefault(key1, {}).setdefault(key2, {})[key3] = {
            "valor": row['Cantidad'],
            "porcentaje": row['Porcentaje']
        }
    return structured_data

  def _process_and_cache_data(self, df: pd.DataFrame, data_type: str, cache_key: tuple):
    if data_type == "keyword":
      processed_data = self.handle_keyword_data(df)
    else:
      processed_data = self.handle_table_data(df)
    
    self.JSON_CACHE[cache_key] = processed_data
    return processed_data

  async def get_data(self, name: str, view_name: str, data_type: str):
    if data_type not in ["table", "keyword"]:
      return JSONResponse(status_code=400, content={"error": "Invalid data_type. Must be 'table' or 'keyword'", "error_type": "invalid_data_type"})
    
    key_name = f"{data_type}_{view_name}"
    cache_key = (name, key_name)
    
    if cache_key in self.JSON_CACHE:
      return self.JSON_CACHE[cache_key]
    
    df = self.DATA_CACHE.get(cache_key)
    if df is None:
      parquet_path = os.path.join(self.DATA_STORAGE_PATH, name, f"{key_name}.parquet")
      if not os.path.exists(parquet_path):
        return JSONResponse(status_code=404, content={"error": f"There is no data uploaded for {view_name}", "error_type": "no_data_uploaded"})
      
      df = pd.read_parquet(parquet_path)
      self.DATA_CACHE[cache_key] = df
    
    return self._process_and_cache_data(df, data_type, cache_key)
  
  async def upload_file(self, name: str, view_name: str, file: UploadFile):
    if not file.filename.endswith('.csv'):
      return JSONResponse(status_code=400, content={"error": "Only CSV files are allowed"})
    
    data_type = "table" if file.filename.startswith("table") else "keyword" if file.filename.startswith("keyword") else None
    
    if data_type not in ["table", "keyword"]:
      return JSONResponse(status_code=400, content={"error": "Invalid file name. Must start with 'table' or 'keyword'", "error_type": "invalid_file_name"})
  
    user_path = os.path.join(self.DATA_STORAGE_PATH, name)
    os.makedirs(user_path, exist_ok=True)
    
    try:
      df = pd.read_csv(file.file, sep=",", encoding="utf-8")
      df.replace([np.inf, -np.inf], np.nan, inplace=True)
      df = df.where(pd.notna(df), None)

      key_name = f"{data_type}_{view_name}"
      cache_key = (name, key_name)
      self.DATA_CACHE[cache_key] = df
      
      parquet_path = os.path.join(user_path, f"{key_name}.parquet")
      df.to_parquet(parquet_path, index=False)
      
      return self._process_and_cache_data(df, data_type, cache_key)
    except Exception as e:
      return JSONResponse(status_code=500, content={"error": f"Error processing file: {str(e)}"})

SDataFrameService = Annotated[DataFrameService, Depends(DataFrameService)]