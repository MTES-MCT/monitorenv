CREATE TABLE public.coastal_cities_areas
(
    id          integer NOT NULL,
    insee_dep   integer,
    insee_com   integer,
    geom        geometry(MultiPolygon, 4326),
    nom_com     character varying
);

CREATE INDEX sidx_coastal_cities_areas_geom
    ON public.coastal_cities_areas USING gist (geom);
