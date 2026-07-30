#!/usr/bin/env python3
"""
Runs the aux35 headroom SPICE simulations and checks them against HW-C-30.

  ./simulations/check-aux35-headroom.py

Three things happen, in order:

1. NETLIST EQUIVALENCE. simulations/aux35-headroom.tsx is a copy of the summing
   amplifier in modules/aux35.circuit.tsx, so the copy is diffed against the
   real module first: same refdes, same component values, and the same partition
   of pins into connected groups. If someone edits the module and not the test
   bench, this fails before any simulation is believed.

2. SIMULATION. Each `.sim.tsx` file is run through ngspice via
   `tsci simulate analog` and the printed table is parsed.

3. CHECKS. For every run, the op-amp output is compared against the rails and
   against a least-squares-fitted pure sine. The fit residual is the clipping
   detector: flattened peaks cannot be represented by a single sinusoid, so the
   residual jumps by orders of magnitude the moment the output starts limiting.
   The 5 Vpp run is a deliberate positive control -- it MUST clip, which is what
   demonstrates the other two runs passing is a real result and not a test that
   always says yes.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SIM_DIR = ROOT / "simulations"

V_SUPPLY = 3.3
OPAMP_SAT_V = 0.025  # MCP6001 VOL / VOH at light load
CHANNEL_GAIN = 10.0 / 22.0  # R5 / R3
TEST_FREQ_HZ = 1000.0

# Rail limits the output must stay inside to be unclipped.
V_MIN_LINEAR = OPAMP_SAT_V
V_MAX_LINEAR = V_SUPPLY - OPAMP_SAT_V

# A pure sine fits to within this fraction of its own amplitude. Clipping pushes
# the residual far above it; measured headroom for the passing runs is ~1e-3.
MAX_SINE_RESIDUAL = 0.02
# Gain error tolerated against the ideal -(R5/R3)*(L+R) prediction.
MAX_GAIN_ERROR = 0.05

RUNS = [
    # (sim file, per-channel input Vpp, must this run clip?)
    ("aux35-headroom-0v9.sim.tsx", 0.9, False),  # HW-C-30 typical
    ("aux35-headroom-2v0.sim.tsx", 2.0, False),  # HW-C-30 "tolerate 2 Vpp"
    # 3.5 and 5.0 bracket the real clipping threshold. Analytically the output
    # runs out of room at 1.65 +/- (1.65 - 0.025) = 3.25 Vpp, i.e. at
    # 3.25 / (R5/R3) / 2 = 3.58 Vpp per channel, so 3.5 must stay clean and 5.0
    # must clip. 5.0 doubles as the positive control for the detector itself.
    ("aux35-headroom-3v5.sim.tsx", 3.5, False),
    ("aux35-headroom-5v0.sim.tsx", 5.0, True),
]

# Components shared between the test bench and the real module. J1/J2 (connectors)
# and R7 (the module-ID divider leg) are intentionally absent from the bench, and
# VSUP/VL/VR are intentionally absent from the module.
BENCH_ONLY = {"VSUP", "VL", "VR"}
MODULE_ONLY = {"J1", "J2", "R7"}


def run(cmd, **kw):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)


def build(path):
    """Build one tsx file and return its circuit JSON."""
    r = run(["bunx", "tsci", "build", str(path)], timeout=900)
    # tsci strips ".tsx" and, for entrypoints named "*.circuit.tsx", ".circuit" too.
    stem = path.name[: -len(".tsx")]
    candidates = [stem, stem[: -len(".circuit")] if stem.endswith(".circuit") else stem]
    for c in candidates:
        out = ROOT / "dist" / path.parent.name / c / "circuit.json"
        if out.exists():
            return json.loads(out.read_text())
    sys.exit(f"build produced no circuit.json for {path}\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}")


def netlist_fingerprint(circuit_json, drop):
    """{refdes: value} and the partition of pins into connected groups."""
    comps = {}
    values = {}
    for e in circuit_json:
        if e["type"] != "source_component":
            continue
        comps[e["source_component_id"]] = e.get("name")
        v = e.get("resistance", e.get("capacitance"))
        values[e.get("name")] = v if v is not None else e.get("manufacturer_part_number")

    groups = {}
    for e in circuit_json:
        if e["type"] != "source_port":
            continue
        refdes = comps.get(e["source_component_id"])
        if refdes in drop:
            continue
        key = e.get("subcircuit_connectivity_map_key")
        if key is None:
            continue
        groups.setdefault(key, set()).add(f"{refdes}.{e['name']}")

    values = {k: v for k, v in values.items() if k not in drop}
    partition = sorted(tuple(sorted(g)) for g in groups.values() if g)
    return values, partition


def check_equivalence():
    print("1. netlist equivalence: test bench vs modules/aux35.circuit.tsx")
    bench = build(SIM_DIR / "aux35-headroom-2v0.sim.tsx")
    module = build(ROOT / "modules" / "aux35.circuit.tsx")

    b_vals, b_part = netlist_fingerprint(bench, BENCH_ONLY)
    m_vals, m_part = netlist_fingerprint(module, MODULE_ONLY)

    ok = True
    if b_vals != m_vals:
        ok = False
        for k in sorted(set(b_vals) | set(m_vals)):
            if b_vals.get(k) != m_vals.get(k):
                print(f"   VALUE MISMATCH {k}: bench={b_vals.get(k)} module={m_vals.get(k)}")
    if b_part != m_part:
        ok = False
        for g in sorted(set(map(tuple, b_part)) ^ set(map(tuple, m_part))):
            side = "bench" if tuple(g) in set(map(tuple, b_part)) else "module"
            print(f"   NET MISMATCH (only in {side}): {g}")
    print(f"   {len(b_vals)} components, {len(b_part)} nets -> {'MATCH' if ok else 'DIFFERENT'}")
    return ok


def simulate(path):
    """Run one sim and parse the printed table into {column: array}."""
    r = run(["bunx", "tsci", "simulate", "analog", str(path)], timeout=1800)
    lines = r.stdout.splitlines()
    header_idx = next((i for i, l in enumerate(lines) if l.startswith("Index")), None)
    if header_idx is None:
        sys.exit(f"no data table from {path.name}\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}")
    cols = lines[header_idx].split()
    rows = []
    for l in lines[header_idx + 1:]:
        parts = l.split()
        if len(parts) != len(cols) or not re.match(r"^\d+$", parts[0]):
            continue
        rows.append([float(x) for x in parts[1:]])
    data = np.array(rows)
    return {name: data[:, i] for i, name in enumerate(cols[1:])}


def sine_fit_residual(t, v, freq_hz):
    """Fit dc + a*cos + b*sin; return (amplitude, dc, residual_rms/amplitude)."""
    w = 2 * np.pi * freq_hz
    basis = np.column_stack([np.ones_like(t), np.cos(w * t), np.sin(w * t)])
    coef, *_ = np.linalg.lstsq(basis, v, rcond=None)
    dc, a, b = coef
    amplitude = float(np.hypot(a, b))
    resid = v - basis @ coef
    return amplitude, float(dc), float(np.sqrt(np.mean(resid**2)) / amplitude)


def main():
    equivalent = check_equivalence()
    print()

    print("2. transient runs (1 kHz, L=R in phase -- worst case for an inverting summer)")
    results = []
    for fname, in_vpp, must_clip in RUNS:
        sig = simulate(SIM_DIR / fname)
        t = sig["time"]
        vout = sig["v(v_out)"]
        vdata = sig["v(v_data)"]
        vbias = sig["v(v_bias)"]
        vl = sig["v(v_l_in)"]
        vr = sig["v(v_r_in)"]

        in_vpp_meas = (vl.max() - vl.min()) + (vr.max() - vr.min())
        expected_vpp = CHANNEL_GAIN * in_vpp_meas
        amp, dc, resid = sine_fit_residual(t, vout, TEST_FREQ_HZ)
        meas_vpp = vout.max() - vout.min()
        gain_err = abs(meas_vpp - expected_vpp) / expected_vpp

        clipped = (
            vout.min() <= V_MIN_LINEAR + 1e-4
            or vout.max() >= V_MAX_LINEAR - 1e-4
            or resid > MAX_SINE_RESIDUAL
        )
        results.append(
            dict(
                file=fname, in_vpp=in_vpp, must_clip=must_clip, clipped=clipped,
                vmin=vout.min(), vmax=vout.max(), vpp=meas_vpp,
                expected_vpp=expected_vpp, gain_err=gain_err, resid=resid,
                bias=vbias.mean(), dc=dc, samples=len(t),
                data_vpp=vdata.max() - vdata.min(),
                low_margin=vout.min() - V_MIN_LINEAR,
                high_margin=V_MAX_LINEAR - vout.max(),
            )
        )
        print(f"   {fname:28} {len(t):5d} samples  in={in_vpp_meas:.3f} Vpp(L+R)")

    print()
    print("3. results")
    hdr = (f"   {'in/ch':>7} {'Vout min':>9} {'Vout max':>9} {'Vout Vpp':>9} "
           f"{'ideal Vpp':>10} {'gain err':>9} {'sine resid':>11} "
           f"{'low mgn':>8} {'high mgn':>9}  verdict")
    print(hdr)
    print("   " + "-" * (len(hdr) - 3))
    for r in results:
        verdict = "CLIPPED" if r["clipped"] else "clean"
        print(f"   {r['in_vpp']:6.1f}V {r['vmin']:8.4f}V {r['vmax']:8.4f}V "
              f"{r['vpp']:8.4f}V {r['expected_vpp']:9.4f}V {r['gain_err']*100:8.2f}% "
              f"{r['resid']*100:10.3f}% {r['low_margin']:7.4f}V {r['high_margin']:8.4f}V"
              f"  {verdict}")

    print()
    print("4. verdict")
    failures = []
    if not equivalent:
        failures.append("test bench netlist no longer matches modules/aux35.circuit.tsx")
    for r in results:
        tag = f"{r['in_vpp']:.1f} Vpp/channel"
        if r["must_clip"]:
            if not r["clipped"]:
                failures.append(f"positive control did not clip at {tag}: the test cannot detect clipping")
            else:
                print(f"   positive control at {tag} clips as designed "
                      f"(sine residual {r['resid']*100:.1f}%, pinned to "
                      f"{r['vmin']:.3f}..{r['vmax']:.3f} V) -- the detector works")
            continue
        if r["clipped"]:
            failures.append(f"clipping at {tag} (Vout {r['vmin']:.4f}..{r['vmax']:.4f} V)")
        elif r["gain_err"] > MAX_GAIN_ERROR:
            failures.append(f"gain error {r['gain_err']*100:.1f}% at {tag}")
        else:
            print(f"   {tag}: clean. Vout {r['vmin']:.4f}..{r['vmax']:.4f} V, "
                  f"{r['low_margin']*1000:.0f} mV / {r['high_margin']*1000:.0f} mV from "
                  f"the saturation limits, sine residual {r['resid']*100:.3f}%, "
                  f"DATA {r['data_vpp']:.4f} Vpp")

    print()
    if failures:
        print("FAIL")
        for f in failures:
            print(f"  - {f}")
        return 1
    print("PASS -- HW-C-30 met: L+R sums to mono with no clipping at 0.9 Vpp typical")
    print("        and at the 2 Vpp hot-source limit, on a 3.3 V rail.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
