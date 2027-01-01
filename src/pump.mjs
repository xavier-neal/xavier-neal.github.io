export function operatingPoint(speed, resistance) {
  // Q in L/s, head in metres. Closed loop with no static lift.
  const shutoff = 30 * (speed / 100) ** 2;
  const pump = q => shutoff - 0.1 * q ** 2;
  const system = q => 0.2 * resistance * q ** 2;
  const flow = Math.sqrt(shutoff / (0.1 + 0.2 * resistance));
  const head = system(flow);
  const power = 9.81 * flow * head / 700;
  return { pump, system, flow, head, power };
}
