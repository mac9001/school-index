import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords, REGION_COLORS } from '../data/db';
import type { University } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  universities: University[];
  focusUniversity?: University;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function CampusMap({
  universities,
  focusUniversity,
  height = 410,
  defaultZoom = Boolean(focusUniversity),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusUniversity);
  const canZoomCollection = !focusUniversity && universities.length > 0 && universities.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `si-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusUniversity) {
      const spanLat = 15;
      const spanLon = 26;
      const s = Math.max(-80, focusUniversity.lat - spanLat);
      const n = Math.min(82, focusUniversity.lat + spanLat);
      const w = Math.max(-178, focusUniversity.lon - spanLon);
      const e = Math.min(178, focusUniversity.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && universities.length > 0 && canZoomCollection) {
      const lats = universities.map((u) => u.lat);
      const lons = universities.map((u) => u.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusUniversity, universities, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusUniversity
    ? `https://www.openstreetmap.org/?mlat=${focusUniversity.lat}&mlon=${focusUniversity.lon}#map=14/${focusUniversity.lat}/${focusUniversity.lon}`
    : '';

  const focusXY = focusUniversity ? project(focusUniversity.lon, focusUniversity.lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusUniversity
              ? `Centered on ${focusUniversity.name} with regional peers`
              : `${universities.length} campus${universities.length === 1 ? '' : 'es'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusUniversity
              ? `Natural Earth campus location map centered on ${focusUniversity.name} in ${focusUniversity.country_name}`
              : `Natural Earth world map showing ${universities.length} global universities`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {universities
                .filter((u) => u.id !== focusUniversity?.id)
                .map((u) => {
                  const xy = project(u.lon, u.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const color = REGION_COLORS[u.region_id] ?? '#60a5fa';
                  return (
                    <Link key={u.id} to={`/universities/${u.id}/`}>
                      <circle className="map-pin-peer" cx={xy[0]} cy={xy[1]} r={4.6} fill={color}>
                        <title>{`${u.name} (${u.country_name}) — Overall ${u.overall_score}/100`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {focusUniversity && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={18} />
                <circle className="map-pin-ring" r={11} />
                <circle className="map-pin-active" r={5.8}>
                  <title>{`${focusUniversity.name} — ${formatCoords(focusUniversity.lat, focusUniversity.lon)}`}</title>
                </circle>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusUniversity && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusUniversity.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusUniversity.city}, {focusUniversity.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusUniversity.lat, focusUniversity.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusUniversity.region_name}</span>
              <span> &middot; Founded {focusUniversity.founded_year} CE</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
