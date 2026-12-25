/** Great-circle endpoints for the four flights, keyed by schedule item id. [lng, lat] */
export interface FlightArc {
  from: [number, number];
  to: [number, number];
  fromLabel: string;
  toLabel: string;
}

const HKG: [number, number] = [113.9185, 22.3089];
const TPE: [number, number] = [121.2328, 25.0777];
const CTS: [number, number] = [141.6923, 42.7752];

export const FLIGHT_ARCS: Record<string, FlightArc> = {
  'd1-br892': { from: HKG, to: TPE, fromLabel: 'HKG', toLabel: 'TPE' },
  'd2-br116': { from: TPE, to: CTS, fromLabel: 'TPE', toLabel: 'CTS' },
  'd9-br115': { from: CTS, to: TPE, fromLabel: 'CTS', toLabel: 'TPE' },
  'd10-br809': { from: TPE, to: HKG, fromLabel: 'TPE', toLabel: 'HKG' },
};
