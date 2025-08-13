from fastapi import APIRouter

from backend.app.controllers.dataframe_controller import route as df_route

routes = APIRouter()

routes.include_router(df_route, prefix="/df", tags=["DataFrame"])