// 红绿灯

// 红绿灯、车流、人群
const sig = { phase: 'walk', t: -1.5, next: 'x' }; // x / y 车行，walk 人行，clear 清空路口

const crossing = () => people.reduce((n, p) => n + (p.st === 'cross'), 0);

function setPhase(p) {
  sig.phase = p;
  sig.t = 0;
}

function requestWalk() {
  if (rush.on) return;
  forceSignal('auto');
  if (sig.phase === 'x' || sig.phase === 'y') {
    sig.next = 'walk';
    setPhase('clear');
  } else if (sig.phase === 'clear' && sig.next !== 'drift') sig.next = 'walk';
}

const boxBusy = () => lanes.some((l) => l.cars.some((c) => c.s > -R - 30 && c.s - c.len < R + 26));

function stepSignal(dt) {
  sig.t += dt;
  if (game.on || rush.on || stepForced()) return;
  const { phase, t } = sig;
  if (phase === 'x' && t > 9) {
    sig.next = 'y';
    setPhase('clear');
  } else if (phase === 'y' && t > 9) {
    sig.next = drift.auto++ % 2 ? 'walk' : 'drift';
    setPhase('clear');
  } else if (phase === 'drift' && !drift.on) {
    sig.next = 'walk';
    setPhase('clear');
  } else if (phase === 'walk' && t > 12) {
    sig.next = drift.want ? 'drift' : 'x';
    setPhase('clear');
  } else if (phase === 'clear' && t > 1.2 && !boxBusy() && !crossing()) {
    setPhase(sig.next);
    if (sig.phase === 'drift') startDrift();
  }
}
