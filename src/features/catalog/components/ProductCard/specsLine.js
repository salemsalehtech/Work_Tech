export function specsLine({ cpu, ram, storage, gpu }) {
  const shortCpu = cpu.replace(/^(Intel|AMD|Apple)\s+/, '').replace(/^Core\s+(i\d-)/, '$1');
  const shortGpu = gpu.replace(/^NVIDIA GeForce\s+/, '').replace(/^AMD\s+/, '');
  const disk = storage >= 1024 ? `${storage / 1024}TB` : `${storage}GB`;
  return [shortCpu, `${ram}GB`, `${disk} SSD`, shortGpu].join(' · ');
}
