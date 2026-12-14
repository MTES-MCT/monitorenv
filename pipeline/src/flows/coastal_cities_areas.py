import geopandas as gpd
from prefect import flow, get_run_logger, task

from src.generic_tasks import extract, load


@task
def extract_coastal_cities_areas() -> gpd.GeoDataFrame:
    return extract(
        db_name="cacem_local",
        query_filepath="cross/cacem/coastal_cities.sql",
        backend="geopandas",
        geom_col="geom",
        crs=4326,
    )


@task
def load_coastal_cities_areas(coastal_cities_areas: gpd.GeoDataFrame):
    load(
        coastal_cities_areas,
        table_name="coastal_cities_areas",
        schema="public",
        db_name="monitorenv_remote",
        logger=get_run_logger(),
        how="replace",
    )


@flow(name="Monitorenv - Coastal cities")
def coastal_cities_areas_flow():
    coastal_cities_areas = extract_coastal_cities_areas()
    load_coastal_cities_areas(coastal_cities_areas)
