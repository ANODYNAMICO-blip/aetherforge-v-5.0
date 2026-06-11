import { Complex, Hypothesis } from "../types";

// Matrix helper: Create identity matrix
export function createIdentity(size: number): Complex[][] {
  const mat: Complex[][] = [];
  for (let r = 0; r < size; r++) {
    const row: Complex[] = [];
    for (let c = 0; c < size; c++) {
      row.push({ re: r === c ? 1 : 0, im: 0 });
    }
    mat.push(row);
  }
  return mat;
}

// Generate random complex number with magnitude normalization if required
export function randomComplex(magnitude: number = 1): Complex {
  const theta = Math.random() * Math.PI * 2;
  const r = Math.random() * magnitude;
  return {
    re: r * Math.cos(theta),
    im: r * Math.sin(theta),
  };
}

// Generate a random initial pure-state density matrix of size 4x4
export function generateInitialDensityMatrix(): Complex[][] {
  const size = 4;
  // Initialize normalized state vector (psi)
  const psi: Complex[] = [];
  let normSq = 0;
  for (let i = 0; i < size; i++) {
    const c = randomComplex(1);
    psi.push(c);
    normSq += c.re * c.re + c.im * c.im;
  }
  const norm = Math.sqrt(normSq);
  for (let i = 0; i < size; i++) {
    psi[i].re /= norm;
    psi[i].im /= norm;
  }

  // Create density matrix = |psi><psi| (Hermitian, trace = 1)
  const density: Complex[][] = [];
  for (let r = 0; r < size; r++) {
    const row: Complex[] = [];
    for (let c = 0; c < size; c++) {
      // psi[r] * conjugate(psi[c])
      const pr = psi[r];
      const pc = psi[c];
      row.push({
        re: pr.re * pc.re + pr.im * pc.im,
        im: pr.im * pc.re - pr.re * pc.im,
      });
    }
    density.push(row);
  }
  return density;
}

// Compute the trace of a 4x4 complex matrix
export function computeTrace(matrix: Complex[][]): Complex {
  const trace: Complex = { re: 0, im: 0 };
  const size = Math.min(matrix.length, 4);
  for (let i = 0; i < size; i++) {
    trace.re += matrix[i][i].re;
    trace.im += matrix[i][i].im;
  }
  return trace;
}

// Multiply 4x4 matrix by complex scalar
export function scaleMatrix(matrix: Complex[][], scalar: Complex): Complex[][] {
  return matrix.map((row) =>
    row.map((val) => ({
      re: val.re * scalar.re - val.im * scalar.im,
      im: val.re * scalar.im + val.im * scalar.re,
    }))
  );
}

// Performs variational quantum unitary update representing the Aetherforge phase rotation
export function applyVariationalStep(density: Complex[][], mutationRate: number): { nextDensity: Complex[][]; coherence: number } {
  const size = 4;
  // phase = exp(1j * theta * mutation) = cos(theta*mutation) + 1j * sin(theta*mutation)
  const theta = (Math.random() - 0.5) * 2 * Math.PI * mutationRate;
  const phase: Complex = {
    re: Math.cos(theta),
    im: Math.sin(theta),
  };

  // Perform unitary phase multiplication: D = D * phase
  // To keep it strictly stable and preserving mathematical hermiticity,
  // we rotate each element and then take the Hermitian conjugate mix
  const nextDensity = density.map((row, r) =>
    row.map((val, c) => {
      // Multiply density[r][c] by phase scalar
      const re = val.re * phase.re - val.im * phase.im;
      const im = val.re * phase.im + val.im * phase.re;
      return { re, im };
    })
  );

  // Re-symmetrize to prevent numerical blow-ups over thousands of ticks (Hermitian projection)
  for (let r = 0; r < size; r++) {
    for (let c = r; c < size; c++) {
      if (r === c) {
        nextDensity[r][c].im = 0; // Real on diagonal
        if (nextDensity[r][c].re < 0.01) nextDensity[r][c].re = 0.01; // Clamp to avoid non-positive eigenvalues
      } else {
        const avgRe = (nextDensity[r][c].re + nextDensity[c][r].re) / 2;
        const avgIm = (nextDensity[r][c].im - nextDensity[c][r].im) / 2;
        nextDensity[r][c] = { re: avgRe, im: avgIm };
        nextDensity[c][r] = { re: avgRe, im: -avgIm };
      }
    }
  }

  // Renormalize trace to 1.0
  const tr = computeTrace(nextDensity);
  const factor = tr.re > 0 ? 1 / tr.re : 1.0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      nextDensity[r][c].re *= factor;
      nextDensity[r][c].im *= factor;
    }
  }

  // Coherence metric: Tr(D^2) (purity rating of the quantum state)
  let sumD2Re = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Element in D_squared = sum_k D[r][k] * D[k][c]
      // Since trace is sum_r (D^2)[r][r]:
      // we only need diagonal terms of D^2
      // For diagonal term (r,r): sum_k D[r][k] * D[k][r]
      // Since it's Hermitian, D[k][r] is conj(D[r][k])
      // sum_k (D[r][k].re^2 + D[r][k].im^2)
      sumD2Re += nextDensity[r][c].re * nextDensity[r][c].re + nextDensity[r][c].im * nextDensity[r][c].im;
    }
  }

  const coherence = Math.min(1.0, Math.max(0.05, sumD2Re));

  return { nextDensity, coherence };
}

// Generate single random hypothesis object
export function spawnHypothesis(domain: string, level: number = 0, initialValueOverride?: number): Hypothesis {
  const rSignature = Array.from({ length: 8 }, () => (Math.random() - 0.5) * 2.5);
  // generate a value between -15 and +15 as starting center
  const baseValue = initialValueOverride !== undefined ? initialValueOverride : (Math.random() - 0.5) * 16;
  return {
    id: Math.random().toString(36).substring(2, 10).toUpperCase(),
    value: baseValue,
    energy: 1.0,
    coherence: 0.5 + Math.random() * 0.3,
    resonanceSignature: rSignature,
    densityMatrix: generateInitialDensityMatrix(),
    level,
    age: 0,
    domain,
  };
}
