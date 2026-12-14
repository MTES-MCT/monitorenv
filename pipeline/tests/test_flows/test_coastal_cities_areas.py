from geopandas.testing import assert_geodataframe_equal

from src.flows.coastal_cities_areas import (
    coastal_cities_areas_flow,
    extract_coastal_cities_areas,
    load_coastal_cities_areas,
)
from src.read_query import read_query


def test_load_coastal_cities_areas(create_cacem_tables):
    coastal_cities_areas = extract_coastal_cities_areas()
    assert coastal_cities_areas.shape[0] == 2

    load_coastal_cities_areas(coastal_cities_areas)
    imported_coastal_cities_areas = read_query(
        db="monitorenv_remote",
        query='SELECT id, geom, insee_dep, insee_com, nom_com FROM coastal_cities_areas',
        backend="geopandas",
        geom_col="geom",
        crs=4326,
    )

    assert_geodataframe_equal(
        coastal_cities_areas, imported_coastal_cities_areas
    )


def test_flow_coastal_cities_areas(create_cacem_tables):
    state = coastal_cities_areas_flow(return_state=True)
    assert state.is_completed()
