from fastapi import APIRouter, UploadFile

from backend.app.services.dataframe_service import SDataFrameService

route = APIRouter()

@route.get("/{name}/{view_name}/{data_type}")
async def get_data(df_service: SDataFrameService, name: str, view_name: str, data_type: str):
    print(route.prefix)
    return await df_service.get_data(name, view_name, data_type)

@route.post("/{name}/{view_name}/upload_file", status_code=200)
async def upload_file(df_service: SDataFrameService, name: str, view_name: str, file: UploadFile):
    return await df_service.upload_file(name, view_name, file)